import getWidgetBlocksByComment from './buildFlatListByCommnet';
import getWidgetBlocks from './buildFlatListByBlock';

/** @namespace window.startPageId */


export default function buildFlatList() {
  return getWidgetBlocksByComment().concat(getWidgetBlocks());
}
