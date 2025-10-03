import React, { useState, useEffect, useMemo } from 'react';

interface Service {
  id: number;
  name: string;
  duration: number;
  price: string;
  employees: Array<{
    id: number;
    firstname: string;
  }>;
}

interface Column {
  key: keyof Service | 'employees';
  label: string;
  sortable?: boolean;
  render?: (service: Service) => React.ReactNode;
}

interface ServiceDataGridProps {
  services: Service[];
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

const ServiceDataGrid: React.FC<ServiceDataGridProps> = ({
  services,
  editUrl,
  deleteUrl,
  translations,
  csrfToken
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);

  const columns: Column[] = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'duration', label: 'Duration', sortable: true },
    { key: 'price', label: 'Price', sortable: true },
    {
      key: 'employees',
      label: 'Employees',
      sortable: false,
      render: (service) => (
        <ul>
          {service.employees.map(employee => (
            <li key={employee.id}>{employee.firstname}</li>
          ))}
        </ul>
      )
    }
  ];

  // Filter and sort services
  const filteredServices = useMemo(() => {
    let sortableData = [...services];

    // Apply search filter
    if (searchTerm) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      sortableData = sortableData.filter(item =>
        item.name.toLowerCase().includes(lowerCaseSearchTerm) ||
        item.price.toString().includes(lowerCaseSearchTerm) ||
        item.duration.toString().includes(lowerCaseSearchTerm) ||
        item.id.toString().includes(lowerCaseSearchTerm) ||
        item.employees.some(emp => emp.firstname.toLowerCase().includes(lowerCaseSearchTerm))
      );
    }

    // Apply sorting
    if (sortConfig !== null) {
      sortableData.sort((a, b) => {
        if (sortConfig.key === 'employees') {
          return 0; // Don't sort by employees
        }

        const key = sortConfig.key as keyof Service;
        if (a[key] < b[key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[key] > b[key]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    return sortableData;
  }, [services, searchTerm, sortConfig]);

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
              {columns.map((column) => (
                <th
                  key={column.key}
                  onClick={() => column.sortable ? requestSort(column.key as string) : null}
                  className={column.sortable ? 'cursor-pointer select-none' : ''}
                >
                  <div className="flex items-center">
                    {column.label}
                    {sortConfig && sortConfig.key === column.key && (
                      <span className="ml-1">
                        {sortConfig.direction === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </div>
                </th>
              ))}
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredServices.length > 0 ? (
              filteredServices.map((service) => (
                <tr key={service.id} className="hover:bg-gray-50">
                  <td>{service.id}</td>
                  <td>{service.name}</td>
                  <td>{service.duration} min</td>
                  <td>{service.price} €</td>
                  <td>
                    {columns.find(col => col.key === 'employees')?.render?.(service) ||
                      service.employees.map(emp => emp.firstname).join(', ')}
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <a
                        href={editUrl.replace('__id__', service.id.toString())}
                        className="btn btn-sm"
                      >
                        {translations.edit || "Edit"}
                      </a>
                      <form
                        method="post"
                        action={deleteUrl.replace('__id__', service.id.toString())}
                        onSubmit={(e) => handleDelete(e, service.id)}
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
                <td colSpan={columns.length + 1} className="text-center py-4">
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

export default ServiceDataGrid;
