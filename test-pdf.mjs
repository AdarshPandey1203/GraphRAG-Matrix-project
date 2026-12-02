(async () => {
    const { PDFParse } = await import('pdf-parse');
    const parser = new PDFParse({ data: Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF') });
    try {
        const textResult = await parser.getText();
        console.log("has getText:", typeof textResult.text);
    } catch (e) {
        console.log("error", e.message);
    }
})();
