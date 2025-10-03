import { Controller } from '@hotwired/stimulus';
import React from 'react';
import { createRoot } from 'react-dom/client';
import ServiceDataGrid from './ServiceDataGrid';

// Connects to data-controller="react-service-grid"
export default class extends Controller<HTMLElement> {
  connect() {
    const props = this.propsValue;
    const root = createRoot(this.element);
    root.render(
      <React.StrictMode>
        <ServiceDataGrid {...props} />
      </React.StrictMode>
    );
  }

  disconnect() {
    // Cleanup will be handled by React 18's createRoot
  }

  get propsValue() {
    const propValues = this.element.dataset.props;
    return propValues ? JSON.parse(propValues) : {};
  }
}
