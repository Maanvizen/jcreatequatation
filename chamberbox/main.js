let rowCounter = 0;

// Initialize with one row - use DOMContentLoaded for better compatibility
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeTable);
} else {
    // DOM is already loaded
    initializeTable();
}

function initializeTable() {
    // Clear any existing rows first (in case of Live Server reload)
    const tableBody = document.getElementById('tableBody');
    if (tableBody) {
        tableBody.innerHTML = '';
        rowCounter = 0;
        addRow();
    }

    // Attach event listeners to main buttons
    const addRowBtn = document.getElementById('addRowBtn');
    const downloadBtn = document.getElementById('downloadBtn');

    if (addRowBtn) {
        // Remove any existing listeners by cloning
        const newAddRowBtn = addRowBtn.cloneNode(true);
        addRowBtn.parentNode.replaceChild(newAddRowBtn, addRowBtn);
        newAddRowBtn.addEventListener('click', addRow);
    }

    if (downloadBtn) {
        // Remove any existing listeners by cloning
        const newDownloadBtn = downloadBtn.cloneNode(true);
        downloadBtn.parentNode.replaceChild(newDownloadBtn, downloadBtn);
        newDownloadBtn.addEventListener('click', downloadPDF);
    }
}

function addRow() {
    rowCounter++;
    const tableBody = document.getElementById('tableBody');
    if (!tableBody) {
        console.error('Table body not found');
        return;
    }

    const newRow = document.createElement('tr');
    newRow.className = 'data-row';
    newRow.id = `row-${rowCounter}`;
    const currentRowId = rowCounter; // Capture current value for closure

    // Create cells
    const cells = [
        { type: 'number', content: '1' }, // Will be updated by renumberRows()
        { type: 'input', inputType: 'text', value: 'チャンバーボックス', id: `item-${currentRowId}` },
        { type: 'input', inputType: 'number', value: '', id: `w-${currentRowId}`, step: '0.01', min: '0' },
        { type: 'input', inputType: 'number', value: '', id: `d-${currentRowId}`, step: '0.01', min: '0' },
        { type: 'input', inputType: 'number', value: '', id: `h-${currentRowId}`, step: '0.01', min: '0' },
        { type: 'input', inputType: 'number', value: '', id: `t-${currentRowId}`, step: '0.01', min: '0' },
        { type: 'input', inputType: 'number', value: '', id: `qty-${currentRowId}`, step: '1', min: '0' },
        { type: 'calculated', id: `perUnit-${currentRowId}`, content: '0.00' },
        { type: 'calculated', id: `total-${currentRowId}`, content: '0.00' },
        { type: 'button', id: currentRowId }
    ];

    cells.forEach((cellConfig, index) => {
        const td = document.createElement('td');

        if (cellConfig.type === 'number') {
            // Row number cell - will be updated by renumberRows()
            td.className = 'row-number';
            td.textContent = cellConfig.content;
        } else if (cellConfig.type === 'input') {
            const input = document.createElement('input');
            input.type = cellConfig.inputType;
            input.value = cellConfig.value;
            input.id = cellConfig.id;
            if (cellConfig.step) input.step = cellConfig.step;
            if (cellConfig.min) input.min = cellConfig.min;

            // Add event listener instead of inline handler
            input.addEventListener('input', function() {
                calculateRow(currentRowId);
            });

            td.appendChild(input);
        } else if (cellConfig.type === 'calculated') {
            td.className = 'calculated';
            td.id = cellConfig.id;
            td.textContent = cellConfig.content;
        } else if (cellConfig.type === 'button') {
            td.className = 'actions-cell';
            const button = document.createElement('button');
            button.className = 'delete-btn';
            button.textContent = '削除';

            // Add event listener instead of inline handler
            button.addEventListener('click', function() {
                deleteRow(currentRowId);
            });

            td.appendChild(button);
        }

        newRow.appendChild(td);
    });

    tableBody.appendChild(newRow);
    calculateRow(currentRowId);

    // Renumber all rows to maintain sequential numbering
    renumberRows();
}

function calculateRow(rowId) {
    // Check if row still exists
    const rowElement = document.getElementById(`row-${rowId}`);
    if (!rowElement) return;

    const w = parseFloat(document.getElementById(`w-${rowId}`).value) || 0;
    const d = parseFloat(document.getElementById(`d-${rowId}`).value) || 0;
    const h = parseFloat(document.getElementById(`h-${rowId}`).value) || 0;
    const t = parseFloat(document.getElementById(`t-${rowId}`).value) || 0;
    const qty = parseInt(document.getElementById(`qty-${rowId}`).value) || 0;

    // Validate inputs (prevent negative values)
    if (w < 0 || d < 0 || h < 0 || t < 0 || qty < 0) {
        console.warn('Negative values detected and will be treated as 0');
    }

    // Calculate 1㎡所当りの㎡ (per unit area)
    // Formula: W * D + 2 * (W * H + D * H)
    const perUnit = (w * d + 2 * (w * h + d * h));

    // Calculate total
    const total = perUnit * qty;

    // Update the calculated fields
    document.getElementById(`perUnit-${rowId}`).textContent = perUnit.toFixed(2);
    document.getElementById(`total-${rowId}`).textContent = total.toFixed(2);

    // Update totals
    updateTotals();
}

function deleteRow(rowId) {
    const row = document.getElementById(`row-${rowId}`);
    if (row) {
        // Confirm deletion if there's only one row
        const totalRows = document.querySelectorAll('#tableBody tr').length;
        if (totalRows === 1) {
            if (!confirm('最後の行を削除してもよろしいですか？')) {
                return;
            }
        }

        row.remove();
        updateTotals();
        renumberRows();
    }
}

function renumberRows() {
    const rows = document.querySelectorAll('#tableBody tr');
    rows.forEach((row, index) => {
        // Update the row number cell (first cell with class 'row-number')
        const numberCell = row.querySelector('.row-number');
        if (numberCell) {
            numberCell.textContent = index + 1;
        } else {
            // Fallback to first cell if class not found
            row.cells[0].textContent = index + 1;
        }
    });
}

function updateTotals() {
    let totalW = 0, totalD = 0, totalH = 0, totalT = 0;
    let totalQty = 0, totalPerUnit = 0, totalTotal = 0;
    let count = 0;

    const rows = document.querySelectorAll('#tableBody tr');

    rows.forEach((row) => {
        const rowId = row.id.split('-')[1];

        // Check if all required elements exist
        const wElement = document.getElementById(`w-${rowId}`);
        const dElement = document.getElementById(`d-${rowId}`);
        const hElement = document.getElementById(`h-${rowId}`);
        const tElement = document.getElementById(`t-${rowId}`);
        const qtyElement = document.getElementById(`qty-${rowId}`);
        const perUnitElement = document.getElementById(`perUnit-${rowId}`);
        const totalElement = document.getElementById(`total-${rowId}`);

        if (wElement && dElement && hElement && tElement && qtyElement && perUnitElement && totalElement) {
            totalW += Math.max(0, parseFloat(wElement.value) || 0);
            totalD += Math.max(0, parseFloat(dElement.value) || 0);
            totalH += Math.max(0, parseFloat(hElement.value) || 0);
            totalT += Math.max(0, parseFloat(tElement.value) || 0);
            totalQty += Math.max(0, parseInt(qtyElement.value) || 0);
            totalPerUnit += Math.max(0, parseFloat(perUnitElement.textContent) || 0);
            totalTotal += Math.max(0, parseFloat(totalElement.textContent) || 0);
            count++;
        }
    });

    // Update total row
    document.getElementById('totalW').textContent = totalW.toFixed(2);
    document.getElementById('totalD').textContent = totalD.toFixed(2);
    document.getElementById('totalH').textContent = totalH.toFixed(2);
    document.getElementById('totalT').textContent = totalT.toFixed(2);
    document.getElementById('totalQty').textContent = totalQty;
    document.getElementById('totalPerUnit').textContent = totalPerUnit.toFixed(2);
    document.getElementById('totalTotal').textContent = totalTotal.toFixed(2);
}

function downloadPDF() {
    // Check if there are any rows
    const rows = document.querySelectorAll('#tableBody tr');
    if (rows.length === 0) {
        alert('テーブルにデータがありません。');
        return;
    }

    // Get the table element
    const table = document.getElementById('dataTable');

    // Clone the table to modify it for PDF
    const clonedTable = table.cloneNode(true);

    // First, replace all inputs with their values BEFORE removing columns
    const inputs = clonedTable.querySelectorAll('input');
    inputs.forEach(input => {
        const span = document.createElement('span');
        span.textContent = input.value || ''; // Use empty string if no value
        span.style.display = 'inline-block';
        span.style.minWidth = '50px';
        input.parentNode.replaceChild(span, input);
    });

    // Remove action buttons from cloned table
    const actionCells = clonedTable.querySelectorAll('.delete-btn');
    actionCells.forEach(cell => cell.remove());

    // Remove the action column header and cells
    const headerRow = clonedTable.querySelector('thead tr');
    if (headerRow && headerRow.cells.length > 0) {
        headerRow.deleteCell(-1);
    }

    const bodyRows = clonedTable.querySelectorAll('tbody tr');
    bodyRows.forEach(row => {
        if (row && row.cells.length > 0) {
            row.deleteCell(-1);
        }
    });

    const footerRow = clonedTable.querySelector('tfoot tr');
    if (footerRow && footerRow.cells.length > 0) {
        footerRow.deleteCell(-1);
    }

    // Add styles to the temp container
    const styleSheet = `
        <style>
            @media print {
                @page {
                    margin: 1cm;
                    size: A4 landscape;
                }
                body {
                    -webkit-print-color-adjust: exact;
                    print-color-adjust: exact;
                }
            }
            body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                margin: 0;
                padding: 20px;
            }
            h1 {
                text-align: center;
                color: #333;
                margin-bottom: 20px;
                font-size: 24px;
            }
            table {
                width: 100%;
                border-collapse: collapse;
                font-size: 14px;
                margin: 0 auto;
            }
            th, td {
                border: 1px solid #333;
                padding: 8px 12px;
                text-align: center;
                vertical-align: middle;
            }
            th {
                background-color: #4472C4 !important;
                color: white !important;
                font-weight: bold;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
            .yellow-header {
                background-color: #FFD966 !important;
                color: #000 !important;
                font-weight: bold;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
            .data-row {
                background-color: #D9E1F2 !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
            .data-row:nth-child(even) {
                background-color: #E9EEF7 !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
            .total-row {
                background-color: #FFE699 !important;
                font-weight: bold;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
            .calculated {
                background-color: #e8f4f8 !important;
                font-weight: 500;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
        </style>
    `;

    // Create the full HTML for PDF
    const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>チャンバーボックス計算表</title>
            ${styleSheet}
        </head>
        <body>
            <h1>チャンバーボックス計算表</h1>
            ${clonedTable.outerHTML}
        </body>
        </html>
    `;

    // Create a new window for printing
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
        alert('ポップアップがブロックされました。ポップアップを許可してください。');
        return;
    }

    printWindow.document.write(htmlContent);
    printWindow.document.close();

    // Wait for content to load then print
    setTimeout(function() {
        printWindow.print();
    }, 250);
}
