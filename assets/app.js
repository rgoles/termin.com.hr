if (typeof structuredClone !== 'function') {
  globalThis.structuredClone = function(obj) {
    return JSON.parse(JSON.stringify(obj));
  };
}

import './bootstrap.js';
/*
 * Welcome to your app's main JavaScript file!
 *
 * We recommend including the built version of this JavaScript file
 * (and its CSS file) in your base layout (base.html.twig).
 */

// any CSS you import will output into a single css file (app.css in this case)
import './styles/app.css';

// Import and start the Stimulus application
import { startStimulusApp } from '@symfony/stimulus-bridge';
startStimulusApp(require.context('./controllers', true, /\.(j|t)sx?$/));

// Register React components
import { registerReactControllerComponents } from '@symfony/ux-react';

// This will register all React components in the react/controllers directory
// and make them available for use in Twig templates
registerReactControllerComponents(require.context('./react/controllers', true, /\.(j|t)sx?$/));

// Make sure the React component resolver is available globally
import { createRoot } from 'react-dom/client';
window.React = require('react');
window.ReactDOM = require('react-dom');
window.createRoot = createRoot;
