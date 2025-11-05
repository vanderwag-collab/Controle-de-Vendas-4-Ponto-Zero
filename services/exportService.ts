
// These will be available globally from the scripts in index.html
declare const jspdf: any;
declare const XLSX: any;

const formatCurrency = (value: any) => {
    if (typeof value === 'number') {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    }
    return value;
};

export const exportToPdf = (title: string, head: string[], body: any[][]) => {
    const { jsPDF } = jspdf;
    const doc = new jsPDF();
    
    doc.text(title, 14, 16);
    
    const formattedBody = body.map(row => row.map(cell => formatCurrency(cell)));

    (doc as any).autoTable({
        startY: 20,
        head: [head],
        body: formattedBody,
        styles: {
            halign: 'left'
        },
        headStyles: {
            fillColor: [0, 51, 102] // hnd-blue
        },
    });

    doc.save(`${title.replace(/ /g, '_')}.pdf`);
};

export const exportToExcel = (title: string, headers: string[], data: any[][]) => {
    const worksheetData = [headers, ...data];
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Relatório');
    
    XLSX.writeFile(workbook, `${title.replace(/ /g, '_')}.xlsx`);
};
