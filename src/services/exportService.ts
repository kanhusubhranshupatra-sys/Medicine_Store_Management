import { MedicineItem, ComputedMedicineItem } from '../types/inventory';

export const exportToJSON = (items: ComputedMedicineItem[]) => {
  const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
    JSON.stringify(items, null, 2)
  )}`;
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', jsonString);
  downloadAnchor.setAttribute('download', `medzo-inventory-${new Date().toISOString().split('T')[0]}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
};

export const exportToCSV = (items: ComputedMedicineItem[]) => {
  const headers = [
    'ID',
    'Name',
    'Generic Name',
    'Batch Number',
    'Category',
    'Dosage Form',
    'Strength',
    'Quantity',
    'Min Threshold',
    'Price ($)',
    'Cost Price ($)',
    'Expiry Date',
    'Days Remaining',
    'Expiry Status',
    'Stock Status',
    'Supplier',
    'Rack Location',
    'Requires Rx',
  ];

  const rows = items.map((item) => [
    item.id,
    `"${item.name.replace(/"/g, '""')}"`,
    `"${item.genericName.replace(/"/g, '""')}"`,
    item.batchNumber,
    item.category,
    item.dosageForm,
    item.strength,
    item.quantity,
    item.minThreshold,
    item.price.toFixed(2),
    item.costPrice.toFixed(2),
    item.expiryDate,
    item.daysUntilExpiry,
    item.expiryStatus,
    item.stockStatus,
    `"${item.supplier.replace(/"/g, '""')}"`,
    item.rackLocation,
    item.requiresPrescription ? 'YES' : 'NO',
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `medzo-inventory-${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
};

export const parseImportJSON = (file: File): Promise<MedicineItem[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed)) {
          resolve(parsed);
        } else {
          reject(new Error('Invalid JSON format: Must be an array of medicine objects'));
        }
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
};
