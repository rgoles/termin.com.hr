import React from 'react';
import { Controller } from '@hotwired/stimulus';
import { createRoot } from 'react-dom/client';

// Define the props interface
interface EmployeeDataGridProps {
  employees: Array<{
    id: number;
    firstname: string;
    email: string;
    // Add other employee properties as needed
  }>;
  editUrl: string;
  deleteUrl: string;
  translations: {
    edit: string;
    delete: string;
    confirmDelete: string;
    search: string;
    noRecords: string;
  };
  csrfToken: string;
}

// Create a React functional component (not a Stimulus controller)
function EmployeeDataGrid(props: EmployeeDataGridProps): React.ReactElement {
  const { employees, editUrl, deleteUrl, translations, csrfToken } = props;
  const [searchTerm, setSearchTerm] = React.useState('');
  const [sortConfig, setSortConfig] = React.useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);

  // Filter and sort employees
  const filteredEmployees = React.useMemo(() => {
    let sortableData = [...employees];

    // Apply search filter
    if (searchTerm) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      sortableData = sortableData.filter(item =>
        item.firstname.toLowerCase().includes(lowerCaseSearchTerm) ||
        item.email.toLowerCase().includes(lowerCaseSearchTerm) ||
        item.id.toString().includes(lowerCaseSearchTerm)
      );
    }

    // Apply sorting
    if (sortConfig !== null) {
      sortableData.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    return sortableData;
  }, [employees, searchTerm, sortConfig]);

  // Handle sorting
  const requestSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Handle delete confirmation
  const handleDelete = (e: React.FormEvent, id: number) => {
    if (!confirm(translations.confirmDelete)) {
      e.preventDefault();
    }
  };

  return (
    <div className="w-full">
      {/* Search input */}
      <div className="mb-4">
        <input
          type="text"
          placeholder={translations.search || "Search..."}
          className="input input-bordered w-full max-w-xs"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Data table */}
      <div className="overflow-x-auto">
        <table className="table w-full">
          <thead>
            <tr>
              <th
                onClick={() => requestSort('id')}
                className="cursor-pointer select-none"
              >
                ID {sortConfig?.key === 'id' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
              </th>
              <th
                onClick={() => requestSort('firstname')}
                className="cursor-pointer select-none"
              >
                Name {sortConfig?.key === 'firstname' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
              </th>
              <th
                onClick={() => requestSort('email')}
                className="cursor-pointer select-none"
              >
                Email {sortConfig?.key === 'email' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredEmployees.length > 0 ? (
              filteredEmployees.map((employee) => (
                <tr key={employee.id} className="hover:bg-gray-50">
                  <td>{employee.id}</td>
                  <td>{employee.firstname}</td>
                  <td>{employee.email}</td>
                  <td>
                    <div className="flex gap-2">
                      <a
                        href={editUrl.replace('__id__', employee.id.toString())}
                        className="btn btn-sm"
                      >
                        {translations.edit || "Edit"}
                      </a>
                      <form
                        method="post"
                        action={deleteUrl.replace('__id__', employee.id.toString())}
                        onSubmit={(e) => handleDelete(e, employee.id)}
                      >
                        <input type="hidden" name="_token" value={csrfToken} />
                        <button type="submit" className="btn btn-sm btn-error">
                          {translations.delete || "Delete"}
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="text-center py-4">
                  {translations.noRecords || "No records found"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Connects to data-controller="react-employee-grid"
export default class extends Controller {
  static values = {
    employees: Array,
    editUrl: String,
    deleteUrl: String,
    translations: Object,
    csrfToken: String
  }

  declare readonly employeesValue: any[];
  declare readonly editUrlValue: string;
  declare readonly deleteUrlValue: string;
  declare readonly translationsValue: {
    edit: string;
    delete: string;
    confirmDelete: string;
    noRecords: string;
    search: string;
  };
  declare readonly csrfTokenValue: string;

  connect() {
    const root = createRoot(this.element);

    root.render(
      <EmployeeDataGrid
        employees={this.employeesValue}
        editUrl={this.editUrlValue}
        deleteUrl={this.deleteUrlValue}
        translations={this.translationsValue}
        csrfToken={this.csrfTokenValue}
      />
    );
  }
}
