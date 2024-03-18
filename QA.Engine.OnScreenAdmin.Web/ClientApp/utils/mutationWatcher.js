import MutationSummary from 'mutation-summary';
import _ from 'lodash';
import { requestComponentsListUpdate } from 'actions/componentTree/actions';

function MutationWatcher(store) {
  const targetNode = window.onScreenMutationWatcherElementId
    ? document.getElementById(window.onScreenMutationWatcherElementId)
    : undefined;
  if (targetNode) {
    const config = { attributes: true, childList: true, subtree: true };
    const observer = new MutationObserver(
      _.debounce((mutationList) => {
        if (mutationList.some(m => m.target !== targetNode)) {
          store.dispatch(requestComponentsListUpdate());
        }
      }, 1000),
    );
    observer.observe(targetNode, config);
  } else {
    const mutationCallback = (summaries) => {
      // const newComponentTree = buildFlatList();
      store.dispatch(requestComponentsListUpdate());
    };

    /* eslint-disable no-new */
    new MutationSummary({
      callback: _.debounce(mutationCallback, 1000),
      queries: [
        {
          element: 'body',
        },
      ],
    });
  }
}

export default MutationWatcher;
