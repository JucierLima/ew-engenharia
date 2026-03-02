import React from 'react';
import { Edit, Trash2 } from 'lucide-react';
import './DataTable.css';

const DataTable = ({ columns, data, onEdit, onDelete }) => {
  return (
    <div className="data-table-container">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col, idx) => (
              <th key={idx}>{col.header}</th>
            ))}
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={idx}>
              {columns.map((col, colIdx) => (
                <td key={colIdx}>{col.render ? col.render(row) : row[col.field]}</td>
              ))}
              <td>
                <div className="table-actions">
                  <button onClick={() => onEdit(row)} className="btn-edit">
                    <Edit size={16} />
                  </button>
                  <button onClick={() => onDelete(row._id)} className="btn-delete">
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
