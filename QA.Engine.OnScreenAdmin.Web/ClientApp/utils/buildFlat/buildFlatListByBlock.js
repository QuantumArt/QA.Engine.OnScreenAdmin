import _ from 'lodash';
import { ELEMENT_TYPE } from '../../constants/elementTypes';

const zoneKey = 'zone';
const widgetKey = 'widget';
const articleKey = 'article';

const isZone = val => val === zoneKey;
const isWidget = val => val === widgetKey;
const isArticle = val => val === articleKey;

const isElement = val => isZone(val) || isWidget(val) || isArticle(val);

const getElementType = (val) => {
  if (isZone(val)) {
    return ELEMENT_TYPE.ZONE;
  } else if (isWidget(val)) {
    return ELEMENT_TYPE.WIDGET;
  } else if (isArticle(val)) {
    return ELEMENT_TYPE.ARTICLE;
  }
  return ELEMENT_TYPE.UNKNOWN;
};

/**
 * Parses comment string for backend data
 * @param {string} val - string, containing all entitie's properties
 * @returns {({
 *   isGlobal: boolean,
 *   isRecursive: boolean,
 *   zoneName: string
 * }|{
 *    alias: string,
 *    published: boolean,
 *    title: string,
 *    type: string,
 *    widgetId: number
 * })}
 */
const mapProperties = (node, type) => {
  const propertiesObj = {};
  switch (type) {
    case ELEMENT_TYPE.WIDGET:
      propertiesObj.widgetId = Number(node.getAttribute('data-id'));
      propertiesObj.alias = node.getAttribute('data-alias');
      propertiesObj.title = node.getAttribute('data-title');
      propertiesObj.type = node.getAttribute('data-type');
      propertiesObj.published = node.getAttribute('data-published');
      propertiesObj.order = node.getAttribute('data-order');
      break;
    case ELEMENT_TYPE.ZONE:
      propertiesObj.zoneName = node.getAttribute('data-name');
      propertiesObj.isRecursive = node.getAttribute('data-isrecursive');
      propertiesObj.isGlobal = node.getAttribute('data-isglobal');
      break;
    case ELEMENT_TYPE.ARTICLE:
      propertiesObj.articleId = Number(node.getAttribute('data-id'));
      propertiesObj.title = node.getAttribute('data-alias');
      propertiesObj.contentId = Number(node.getAttribute('data-contentid'));
      propertiesObj.published = node.getAttribute('data-published');
      break;
    default:
      break;
  }
  return propertiesObj;
};

/**
 * Constructs list element using comment's data.
 * @param {('widget'|'zone'|'article')} type
 * @param {string} val - string, containing all entitie's properties
 * @param {string} onScreenId - unique component id
 * @param {string} parentOnScreenId
 * @param {number} nestLevel
 * @returns {{
 *  isSelected: boolean,
 *  type: ('widget'|'zone'|'article'),
 *  nestLevel: number,
 *  onScreenId: string,
 *  parentOnScreenId: string,
 *  properties: Object
 *  }}
 */
const constructElement = (
  type,
  node,
  onScreenId,
  parentOnScreenId,
  nestLevel,
) => ({
  onScreenId,
  parentOnScreenId,
  isSelected: false,
  type,
  nestLevel,
  properties: mapProperties(node, type),
});

function getCords(node) {
  const postion = node.getBoundingClientRect();
  return {
    top: postion.top,
    left: postion.left,
    width: postion.width,
    height: postion.height,
  };
}

export default function getWidgetBlock() {
  const list = [];
  const hashMap = {};
  const mapEl = (node, parentOnScreenId, nestLevel) => {
    const infoType = node.getAttribute ? node.getAttribute('data-info') : null;
    if (!isElement(infoType)) {
      const collection = node.children;
      for (let i = 0; i < collection.length; i += 1) {
        mapEl(collection[i], parentOnScreenId, nestLevel);
      }
      return;
    }

    //   let parentOnScreenId = null;
    //   if (stack.length !== 0) {
    //     parentOnScreenId = stack[stack.length - 1].onScreenId;
    //   }
    //   const type = getElementType(val);
    //   const onScreenId = _.uniqueId(type);
    //   const el = constructElement(
    //     type,
    //     val,
    //     onScreenId,
    //     parentOnScreenId,
    //     stack.length + 1
    //   );
    //   hashMap[el.onScreenId] = el;
    //   if (type === "zone") {
    //     if (el.nestLevel === 1) {
    //       el.properties.parentAbstractItemId = el.properties.isGlobal
    //         ? Number(window.startPageId)
    //         : Number(window.currentPageId);
    //     } else {
    //       el.properties.parentAbstractItemId =
    //         hashMap[el.parentOnScreenId].properties.widgetId;
    //     }
    //   }
    //   el.properties.componentCoords = getCords(node, el);
    //   stack.push(el);

    const type = getElementType(infoType);
    const onScreenId = _.uniqueId(type);
    const el = constructElement(
      type,
      node,
      onScreenId,
      parentOnScreenId,
      nestLevel,
    );

    hashMap[el.onScreenId] = el;
    if (type === ELEMENT_TYPE.ZONE) {
      if (el.nestLevel === 1) {
        el.properties.parentAbstractItemId = el.properties.isGlobal
          ? Number(window.startPageId)
          : Number(window.currentPageId);
      } else {
        el.properties.parentAbstractItemId =
          hashMap[el.parentOnScreenId].properties.widgetId;
      }
    }

    el.properties.componentCoords = getCords(node, el);
    list.push(el);

    const collection = node.children;
    for (let i = 0; i < collection.length; i += 1) {
      mapEl(collection[i], onScreenId, nestLevel + 1);
    }
  };

  const collection = document.children;
  for (let i = 0; i < collection.length; i += 1) {
    mapEl(collection[i], null, 1);
  }

  return list;
}
