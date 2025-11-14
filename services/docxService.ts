
// This service interacts with libraries loaded from CDNs (mammoth.js, docx.js)
// We cast `window` to `any` to access these global libraries without TypeScript errors.

export const extractTextFromFile = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const arrayBuffer = event.target?.result;
            if (arrayBuffer instanceof ArrayBuffer) {
                (window as any).mammoth.extractRawText({ arrayBuffer })
                    .then((result: { value: string }) => {
                        resolve(result.value);
                    })
                    .catch((err: any) => {
                        console.error("Error extracting text with Mammoth.js:", err);
                        reject(new Error("Could not read the content of the .docx file."));
                    });
            } else {
                reject(new Error("Failed to read file as ArrayBuffer."));
            }
        };
        reader.onerror = (error) => {
            console.error("FileReader error:", error);
            reject(new Error("An error occurred while reading the file."));
        };
        reader.readAsArrayBuffer(file);
    });
};

export const createDocx = async (content: string): Promise<Blob> => {
    if (typeof (window as any).docx === 'undefined') {
        throw new Error("The 'docx' library is not available. Please wait for it to load and try again.");
    }
    
    const { 
        Document, Packer, Paragraph, TextRun, AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle 
    } = (window as any).docx;

    const docChildren: any[] = [];
    const allLines = content.split('\n');

    // --- 1. Process Header ---
    const headerLines = allLines.slice(0, 4); 
    const schoolLine = headerLines.find(l => l.includes('TRƯỜNG THCS')) || '';
    const deptLine = headerLines.find(l => l.includes('TỔ KHOA HỌC')) || '';
    const countryLine = headerLines.find(l => l.includes('CỘNG HOÀ')) || '';
    const mottoLine = headerLines.find(l => l.includes('Độc lập')) || '';

    const headerTable = new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        columnWidths: [55, 45],
        rows: [
            new TableRow({
                children: [
                    new TableCell({
                        children: [
                            new Paragraph({
                                children: [new TextRun({ text: schoolLine.toUpperCase(), bold: true, font: "Times New Roman", size: 24 })], // 12pt
                            }),
                            new Paragraph({
                                children: [new TextRun({ text: deptLine.toUpperCase(), bold: true, font: "Times New Roman", size: 24 })],
                            }),
                        ],
                        borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
                    }),
                    new TableCell({
                        children: [
                            new Paragraph({
                                alignment: AlignmentType.CENTER,
                                children: [new TextRun({ text: countryLine.toUpperCase(), bold: true, font: "Times New Roman", size: 26 })], // 13pt
                            }),
                            new Paragraph({
                                alignment: AlignmentType.CENTER,
                                children: [new TextRun({ text: mottoLine, bold: true, font: "Times New Roman", size: 26 })],
                            }),
                        ],
                        borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
                    }),
                ],
            }),
        ],
    });
    docChildren.push(headerTable);
    docChildren.push(new Paragraph({ text: '' })); // Spacer

    // --- 2. Process Body ---
    let signatureStartIndex = allLines.findIndex(l => l.trim() === 'TỔ TRƯỞNG');
    if (signatureStartIndex === -1) {
        signatureStartIndex = allLines.findIndex(l => l.trim() === 'THƯ KÝ');
    }
    if (signatureStartIndex === -1) signatureStartIndex = allLines.length;

    const bodyLines = allLines.slice(4, signatureStartIndex);

    bodyLines.forEach(line => {
        const trimmedLine = line.trim();
        if (trimmedLine === '') {
            // We'll handle spacing with paragraph properties instead of empty lines
            return;
        }

        let paragraph;

        if (trimmedLine.match(/^Phú lộc, ngày/i)) {
            paragraph = new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [new TextRun({ text: trimmedLine, italic: true, font: "Times New Roman", size: 26 })],
                spacing: { after: 300 },
            });
        } else if (trimmedLine.startsWith("BIÊN BẢN") || trimmedLine.startsWith("HỌP TỔ CHUYÊN MÔN")) {
            paragraph = new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: trimmedLine.toUpperCase(), bold: true, font: "Times New Roman", size: 28 })], // 14pt
                spacing: { after: 150 },
            });
        } else if (trimmedLine.match(/^(I|V|X)+\./)) { // Roman numerals
            paragraph = new Paragraph({
                alignment: AlignmentType.LEFT,
                children: [new TextRun({ text: trimmedLine.toUpperCase(), bold: true, font: "Times New Roman", size: 26 })],
                spacing: { before: 200, after: 100 },
            });
        } else if (trimmedLine.match(/^\d+\./)) { // Numbered list
            paragraph = new Paragraph({
                alignment: AlignmentType.JUSTIFIED,
                children: [new TextRun({ text: trimmedLine, bold: true, font: "Times New Roman", size: 26 })],
                spacing: { after: 100 },
            });
        } else if (trimmedLine.startsWith("-") || trimmedLine.startsWith("+")) {
            paragraph = new Paragraph({
                alignment: AlignmentType.JUSTIFIED,
                children: [new TextRun({ text: trimmedLine, font: "Times New Roman", size: 26 })],
                indent: { left: 720 }, // 0.5 inch indent
                spacing: { after: 100 },
            });
        } else {
            paragraph = new Paragraph({
                alignment: AlignmentType.JUSTIFIED,
                children: [new TextRun({ text: trimmedLine, font: "Times New Roman", size: 26 })],
                spacing: { after: 100 },
            });
        }
        docChildren.push(paragraph);
    });

    // --- 3. Process Signatures ---
    if (signatureStartIndex < allLines.length) {
        docChildren.push(new Paragraph({ text: '' })); // Spacer
        
        const chiefNameLine = allLines.find(l => l.includes('Tìa Quốc Thắng')) || 'Tìa Quốc Thắng';
        const secretaryNameLine = allLines.find(l => l.includes('Trương Thị Hằng Ny')) || 'Trương Thị Hằng Ny';

        const signatureTable = new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            columnWidths: [50, 50],
            rows: [
                new TableRow({
                    children: [
                        new TableCell({
                            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "TỔ TRƯỞNG", bold: true, font: "Times New Roman", size: 26 })] })],
                            borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
                        }),
                        new TableCell({
                            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "THƯ KÝ", bold: true, font: "Times New Roman", size: 26 })] })],
                            borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
                        }),
                    ]
                }),
                new TableRow({
                    children: [
                        new TableCell({ children: [new Paragraph(" "), new Paragraph(" "), new Paragraph(" "), new Paragraph(" ")] , borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } }}),
                        new TableCell({ children: [new Paragraph(" "), new Paragraph(" "), new Paragraph(" "), new Paragraph(" ")] , borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } }}),
                    ]
                }),
                new TableRow({
                    children: [
                        new TableCell({
                            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: chiefNameLine, bold: true, font: "Times New Roman", size: 26 })] })],
                            borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
                        }),
                        new TableCell({
                            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: secretaryNameLine, bold: true, font: "Times New Roman", size: 26 })] })],
                            borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
                        }),
                    ]
                })
            ],
        });
        docChildren.push(signatureTable);
    }

    // --- 4. Create Document ---
    const doc = new Document({
        sections: [{
            properties: {
                page: {
                    margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }, // 1 inch
                },
            },
            children: docChildren,
        }],
    });

    // --- 5. Pack and return Blob ---
    try {
        const blob = await Packer.toBlob(doc);
        return blob;
    } catch (err) {
        console.error("Error during Packer.toBlob:", err);
        throw new Error("Failed to generate the .docx file blob.");
    }
};
