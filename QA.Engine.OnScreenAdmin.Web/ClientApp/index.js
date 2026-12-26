import React from 'react';
import ReactDOM from 'react-dom';
import configureStore from './store/configureStore';
import App from './App';
import './qpInteraction/QP8BackendApi.Interaction';
import init from './init';

const { store, persistor } = configureStore();

init();
ReactDOM.render(
  <App store={store} persistor={persistor} />,
  document.getElementById('sidebarplaceholder'),
);
