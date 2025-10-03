import React, { useState, useEffect, useMemo } from 'react';

interface Employee {
  id: number;
  firstname: string;
  email: string;
}

interface Column {
  key: keyof Employee;
  label: string;
  sortable?: boolean;
}

interface EmployeeDataGridProps {
  employees: Employee[];
  editUrl: string;
  deleteUrl: string;
  translations: {
    edit: string;
    delete: string;
    confirmDelete: string;
    noRecords: string;
    search: string;
  };
  csrfToken: string;
}

const EmployeeDataGrid: React.FC<EmployeeDataGridProps> = ({
  employees,
  editUrl,
  deleteUrl,
  translations,
  csrfToken
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: keyof Employee; direction: 'asc' | 'desc' } | null>(null);

  // Filter and sort employees
  const filteredEmployees = useMemo(() => {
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
  const requestSort = (key: keyof Employee) => {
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
};

export default EmployeeDataGrid;
