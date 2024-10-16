import _ from 'lodash';
import { ELEMENT_TYPE } from '../../constants/elementTypes';

const zoneKey = 'zone';
const widgetKey = 'widget';
const articleKey = 'article';

const isZone = val => val === zoneKey;
const isWidget = val => val === widgetKey;
const isArticle = val => val === articleKey;

const isElement = val => isZone(val) || isWidget(val) || isArticle(val);

const getIndexComponent = (item) => {
  switch (item.type) {
    case ELEMENT_TYPE.WIDGET:
      return `${item.type}__${item.properties.widgetId}`;
    case ELEMENT_TYPE.ZONE:
      return `${item.type}__${item.properties.zoneName}__${item.properties.parentAbstractItemId}`;
    case ELEMENT_TYPE.ARTICLE:
      return `${item.type}__${item.properties.articleId}`;
    default:
      return item.onScreenId;
  }
};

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
      propertiesObj.widgetId = parseInt(node.getAttribute('data-id'), 10);
      propertiesObj.alias = node.getAttribute('data-alias');
      propertiesObj.title = node.getAttribute('data-title');
      propertiesObj.type = node.getAttribute('data-type');
      propertiesObj.published = node.getAttribute('data-published');
      propertiesObj.order = node.getAttribute('data-order');
      break;
    case ELEMENT_TYPE.ZONE:
      propertiesObj.zoneName = node.getAttribute('data-name');
      propertiesObj.isRecursive = node.getAttribute('data-isrecursive') === 'true';
      propertiesObj.isGlobal = node.getAttribute('data-isglobal') === 'true';
      break;
    case ELEMENT_TYPE.ARTICLE:
      propertiesObj.articleId = parseInt(node.getAttribute('data-id'), 10);
      propertiesObj.title = node.getAttribute('data-title');
      propertiesObj.contentId = parseInt(node.getAttribute('data-contentid'), 10);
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
  const range = document.createRange();
  range.setStartBefore(node);
  range.setEndAfter(node);
  const postion = range.getBoundingClientRect();
  return {
    top: postion.top + window.scrollY,
    left: postion.left + window.scrollX,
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

    const type = getElementType(infoType);
    const el = constructElement(
      type,
      node,
      _.uniqueId(type),
      parentOnScreenId,
      nestLevel,
    );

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

    el.properties.componentCoords = getCords(node);

    el.onScreenId = getIndexComponent(el);
    hashMap[el.onScreenId] = el;

    list.push(el);

    const collection = node.children;
    for (let i = 0; i < collection.length; i += 1) {
      mapEl(collection[i], el.onScreenId, nestLevel + 1);
    }
  };

  const collection = document.children;
  for (let i = 0; i < collection.length; i += 1) {
    mapEl(collection[i], null, 1);
  }

  return list;
}
