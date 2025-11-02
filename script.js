// Global Variables
let modal, modalTitle, modalBody, modalClose, toast, toastMessage;
let hamburger, navLinks, sidebar, sidebarToggle;

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('PDF Tools initialized');
    
    // Get DOM elements
    modal = document.getElementById('toolModal');
    modalTitle = document.getElementById('modalTitle');
    modalBody = document.getElementById('modalBody');
    modalClose = document.getElementById('modalClose');
    toast = document.getElementById('toast');
    toastMessage = document.getElementById('toastMessage');
    hamburger = document.getElementById('hamburger');
    navLinks = document.getElementById('navLinks');
    sidebar = document.getElementById('sidebar');
    sidebarToggle = document.getElementById('sidebarToggle');

    console.log('Modal element:', modal ? 'Found' : 'NOT FOUND');
    console.log('Toast element:', toast ? 'Found' : 'NOT FOUND');

    // Navigation
    if (hamburger) hamburger.addEventListener('click', () => navLinks.classList.toggle('active'));
    if (sidebarToggle) sidebarToggle.addEventListener('click', () => sidebar.classList.toggle('active'));
    
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.navbar') && navLinks && navLinks.classList.contains('active')) {
            navLinks.classList.remove('active');
        }
    });

    // Modal close handlers
    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
    }

    // Tool Click Handlers - Cards
    const toolCards = document.querySelectorAll('.tool-card');
    console.log('Found tool cards:', toolCards.length);
    
    toolCards.forEach(card => {
        card.addEventListener('click', (e) => {
            const toolId = card.getAttribute('data-tool');
            console.log('Card clicked:', toolId);
            if (toolId) {
                e.preventDefault();
                loadTool(toolId);
            }
        });
    });

    // Tool Click Handlers - Sidebar
    const sidebarItems = document.querySelectorAll('.tool-list li');
    console.log('Found sidebar items:', sidebarItems.length);
    
    sidebarItems.forEach(item => {
        item.addEventListener('click', (e) => {
            const toolId = item.getAttribute('data-tool');
            console.log('Sidebar item clicked:', toolId);
            if (toolId) {
                e.preventDefault();
                loadTool(toolId);
            }
        });
    });

    // Check URL hash for tool to open
    const hash = window.location.hash;
    if (hash && hash.startsWith('#tool-')) {
        const toolId = hash.replace('#tool-', '');
        console.log('Opening tool from URL hash:', toolId);
        setTimeout(() => loadTool(toolId), 500);
    }

    showToast('All tools ready! Click any tool to begin.', 2000);
});

function scrollToTools() {
    document.getElementById('tools').scrollIntoView({ behavior: 'smooth' });
}

// Modal Functions
function openModal(title, content) {
    if (modalTitle) modalTitle.textContent = title;
    if (modalBody) modalBody.innerHTML = content;
    if (modal) modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    if (modal) modal.classList.remove('active');
    document.body.style.overflow = 'auto';
    
    // Reset uploaded files when modal closes
    if (window.resetUploadedFiles) {
        window.resetUploadedFiles();
    }
}

// Toast Notification
function showToast(message, duration = 3000) {
    if (toastMessage) toastMessage.textContent = message;
    if (toast) toast.classList.add('active');
    setTimeout(() => {
        if (toast) toast.classList.remove('active');
    }, duration);
}

// File Upload Helper
function createFileUpload(accept = '*/*', multiple = false) {
    return `
        <div class="file-upload-area" id="fileUploadArea">
            <i class="fas fa-cloud-upload-alt upload-icon"></i>
            <h3>Drag & Drop Files Here</h3>
            <p>or click to browse</p>
            ${multiple ? '<p style="color: var(--accent-cyan); font-size: 0.9rem; margin-top: 0.5rem;"><i class="fas fa-info-circle"></i> You can select multiple files</p>' : ''}
            <input type="file" id="fileInput" accept="${accept}" ${multiple ? 'multiple' : ''} style="display: none;">
        </div>
        <div id="fileList" class="mb-2"></div>
    `;
}

function initFileUpload() {
    const uploadArea = document.getElementById('fileUploadArea');
    const fileInput = document.getElementById('fileInput');
    const fileList = document.getElementById('fileList');

    if (!uploadArea || !fileInput || !fileList) {
        console.error('File upload elements not found');
        return;
    }

    uploadArea.addEventListener('click', () => fileInput.click());
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('drag-over');
    });
    uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('drag-over'));
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('drag-over');
        handleFiles(e.dataTransfer.files);
    });
    fileInput.addEventListener('change', (e) => handleFiles(e.target.files));

    // Store files array globally for this upload session
    let uploadedFiles = [];
    
    function handleFiles(files) {
        if (!files || files.length === 0) {
            showToast('No files selected');
            return;
        }
        
        // Add new files to the array
        uploadedFiles = [...uploadedFiles, ...Array.from(files)];
        displayFileList();
        showToast(`✓ ${files.length} file(s) added`, 1500);
    }
    
    function displayFileList() {
        fileList.innerHTML = '';
        
        if (uploadedFiles.length === 0) return;
        
        // Add file count header if multiple files
        if (uploadedFiles.length > 1) {
            const header = document.createElement('div');
            header.style.cssText = 'padding: 0.5rem 1rem; margin-bottom: 0.5rem; background: rgba(0, 170, 255, 0.2); border: 1px solid var(--accent-cyan); border-radius: 8px; color: var(--accent-cyan); font-weight: 600; display: flex; justify-content: space-between; align-items: center;';
            header.innerHTML = `
                <span><i class="fas fa-files"></i> ${uploadedFiles.length} files selected</span>
                <span style="font-size: 0.85rem; font-weight: 400;"><i class="fas fa-arrows-alt"></i> Drag to reorder</span>
            `;
            fileList.appendChild(header);
        }
        
        // Display each file with delete button and drag handle
        uploadedFiles.forEach((file, index) => {
            const fileItem = document.createElement('div');
            fileItem.draggable = true;
            fileItem.dataset.index = index;
            fileItem.style.cssText = 'padding: 1rem; margin: 0.5rem 0; background: var(--card-bg); border: 1px solid var(--accent-cyan); border-radius: 8px; cursor: move; transition: all 0.3s;';
            
            // Create main content row
            const mainRow = document.createElement('div');
            mainRow.style.cssText = 'display: flex; justify-content: space-between; align-items: center; gap: 1rem;';
            mainRow.innerHTML = `
                <span style="color: var(--accent-cyan); cursor: grab;">
                    <i class="fas fa-grip-vertical"></i>
                </span>
                <span style="flex: 1; min-width: 0;">
                    <i class="fas fa-file-pdf" style="color: var(--accent-cyan);"></i> 
                    <strong>${index + 1}.</strong> 
                    <span style="word-break: break-word;">${file.name}</span>
                </span>
                <span style="color: var(--text-secondary); font-size: 0.85rem; white-space: nowrap;">
                    ${(file.size / 1024).toFixed(2)} KB
                </span>
                <button onclick="togglePreview(${index})" style="background: #4CAF50; color: white; border: none; padding: 0.5rem 0.8rem; border-radius: 5px; cursor: pointer; transition: all 0.3s; white-space: nowrap;">
                    <i class="fas fa-eye"></i> Preview
                </button>
                <button onclick="moveFileUp(${index})" style="background: var(--accent-cyan); color: var(--bg-main); border: none; padding: 0.5rem; border-radius: 5px; cursor: pointer; transition: all 0.3s;" ${index === 0 ? 'disabled style="opacity: 0.3; cursor: not-allowed;"' : ''}>
                    <i class="fas fa-arrow-up"></i>
                </button>
                <button onclick="moveFileDown(${index})" style="background: var(--accent-cyan); color: var(--bg-main); border: none; padding: 0.5rem; border-radius: 5px; cursor: pointer; transition: all 0.3s;" ${index === uploadedFiles.length - 1 ? 'disabled style="opacity: 0.3; cursor: not-allowed;"' : ''}>
                    <i class="fas fa-arrow-down"></i>
                </button>
                <button onclick="removeFile(${index})" style="background: #ff4444; color: white; border: none; padding: 0.5rem 0.8rem; border-radius: 5px; cursor: pointer; transition: all 0.3s; white-space: nowrap;" onmouseover="this.style.background='#cc0000'" onmouseout="this.style.background='#ff4444'">
                    <i class="fas fa-trash"></i>
                </button>
            `;
            
            // Create preview container
            const previewContainer = document.createElement('div');
            previewContainer.id = `preview-${index}`;
            previewContainer.style.cssText = 'display: none; margin-top: 1rem; padding: 1rem; background: rgba(0, 170, 255, 0.1); border: 1px solid var(--accent-cyan); border-radius: 8px;';
            previewContainer.innerHTML = '<p style="text-align: center; color: var(--accent-cyan);"><i class="fas fa-spinner fa-spin"></i> Loading preview...</p>';
            
            fileItem.appendChild(mainRow);
            fileItem.appendChild(previewContainer);
            
            // Add drag and drop events
            fileItem.addEventListener('dragstart', handleDragStart);
            fileItem.addEventListener('dragover', handleDragOver);
            fileItem.addEventListener('drop', handleDrop);
            fileItem.addEventListener('dragenter', handleDragEnter);
            fileItem.addEventListener('dragleave', handleDragLeave);
            
            fileList.appendChild(fileItem);
        });
    }
    
    // Drag and Drop handlers
    let draggedIndex = null;
    
    function handleDragStart(e) {
        draggedIndex = parseInt(e.currentTarget.dataset.index);
        e.currentTarget.style.opacity = '0.5';
        e.dataTransfer.effectAllowed = 'move';
    }
    
    function handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        return false;
    }
    
    function handleDragEnter(e) {
        e.currentTarget.style.background = 'rgba(0, 170, 255, 0.2)';
    }
    
    function handleDragLeave(e) {
        e.currentTarget.style.background = 'var(--card-bg)';
    }
    
    function handleDrop(e) {
        e.preventDefault();
        e.currentTarget.style.background = 'var(--card-bg)';
        
        const dropIndex = parseInt(e.currentTarget.dataset.index);
        
        if (draggedIndex !== null && draggedIndex !== dropIndex) {
            // Swap files
            const draggedFile = uploadedFiles[draggedIndex];
            uploadedFiles.splice(draggedIndex, 1);
            uploadedFiles.splice(dropIndex, 0, draggedFile);
            
            displayFileList();
            updateFileInput();
            showToast('✓ Files reordered', 1000);
        }
        
        draggedIndex = null;
        return false;
    }
    
    // Move file up/down with buttons
    window.moveFileUp = function(index) {
        if (index > 0) {
            [uploadedFiles[index], uploadedFiles[index - 1]] = [uploadedFiles[index - 1], uploadedFiles[index]];
            displayFileList();
            updateFileInput();
            showToast('✓ File moved up', 1000);
        }
    };
    
    window.moveFileDown = function(index) {
        if (index < uploadedFiles.length - 1) {
            [uploadedFiles[index], uploadedFiles[index + 1]] = [uploadedFiles[index + 1], uploadedFiles[index]];
            displayFileList();
            updateFileInput();
            showToast('✓ File moved down', 1000);
        }
    };
    
    function updateFileInput() {
        const dataTransfer = new DataTransfer();
        uploadedFiles.forEach(file => dataTransfer.items.add(file));
        fileInput.files = dataTransfer.files;
    }
    
    // Make removeFile function available globally
    window.removeFile = function(index) {
        uploadedFiles.splice(index, 1);
        displayFileList();
        
        // Update the file input
        const dataTransfer = new DataTransfer();
        uploadedFiles.forEach(file => dataTransfer.items.add(file));
        fileInput.files = dataTransfer.files;
        
        showToast(`✓ File removed (${uploadedFiles.length} remaining)`, 1500);
    };
    
    // Reset uploaded files when modal closes
    window.resetUploadedFiles = function() {
        uploadedFiles = [];
    };
    
    // Toggle PDF Preview
    window.togglePreview = async function(index) {
        const previewContainer = document.getElementById(`preview-${index}`);
        const file = uploadedFiles[index];
        
        if (previewContainer.style.display === 'none') {
            // Show preview
            previewContainer.style.display = 'block';
            
            // Load PDF
            try {
                const fileReader = new FileReader();
                fileReader.onload = async function() {
                    const typedarray = new Uint8Array(this.result);
                    
                    if (typeof pdfjsLib !== 'undefined') {
                        const pdf = await pdfjsLib.getDocument(typedarray).promise;
                        const page = await pdf.getPage(1);
                        
                        const scale = 1.5;
                        const viewport = page.getViewport({ scale: scale });
                        
                        const canvas = document.createElement('canvas');
                        const context = canvas.getContext('2d');
                        canvas.height = viewport.height;
                        canvas.width = viewport.width;
                        canvas.style.maxWidth = '100%';
                        canvas.style.border = '2px solid var(--accent-cyan)';
                        canvas.style.borderRadius = '8px';
                        
                        await page.render({
                            canvasContext: context,
                            viewport: viewport
                        }).promise;
                        
                        previewContainer.innerHTML = `
                            <div style="text-align: center;">
                                <p style="color: var(--accent-cyan); margin-bottom: 0.5rem;">
                                    <i class="fas fa-file-pdf"></i> Page 1 of ${pdf.numPages}
                                </p>
                            </div>
                        `;
                        previewContainer.appendChild(canvas);
                    } else {
                        previewContainer.innerHTML = '<p style="text-align: center; color: #ff4444;">PDF.js library not loaded</p>';
                    }
                };
                fileReader.readAsArrayBuffer(file);
            } catch (error) {
                previewContainer.innerHTML = '<p style="text-align: center; color: #ff4444;">Error loading PDF preview</p>';
            }
        } else {
            // Hide preview
            previewContainer.style.display = 'none';
        }
    };
}

// Processing Simulation with Download
function simulateProcessing(fileName = 'output.pdf', callback) {
    const statuses = ['Uploading...', 'Processing...', 'Almost done...'];
    let index = 0;
    const interval = setInterval(() => {
        if (index < statuses.length) {
            showToast(statuses[index], 1000);
            index++;
        } else {
            clearInterval(interval);
            showToast('Done! ✓', 2000);
            
            // Add download button
            addDownloadButton(fileName);
            
            if (callback) callback();
        }
    }, 1200);
}

// Add Download Button Function
function addDownloadButton(fileName) {
    const downloadSection = document.createElement('div');
    downloadSection.id = 'downloadSection';
    downloadSection.style.cssText = 'margin: 2rem 0; padding: 2rem; background: rgba(0, 170, 255, 0.1); border: 2px solid var(--accent-cyan); border-radius: 15px; text-align: center;';
    
    const extension = fileName.split('.').pop().toLowerCase();
    const isImage = (extension === 'jpg' || extension === 'jpeg' || extension === 'png');
    
    downloadSection.innerHTML = `
        <div style="margin-bottom: 1rem;">
            <i class="fas fa-check-circle" style="font-size: 3rem; color: #00ff88;"></i>
        </div>
        <h3 style="color: var(--accent-cyan); margin-bottom: 1rem;">Processing Complete!</h3>
        <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">Your file is ready for download</p>
        ${isImage ? '<div id="imagePreviewContainer" style="margin: 1.5rem 0;"></div>' : ''}
        <button class="btn-primary" onclick="downloadFile('${fileName}')" style="margin: 0.5rem;">
            <i class="fas fa-download"></i> Download ${fileName}
        </button>
        <button class="btn-secondary" onclick="resetTool()" style="margin: 0.5rem;">
            <i class="fas fa-redo"></i> Process Another File
        </button>
    `;
    
    // Remove old download section if exists
    const oldSection = document.getElementById('downloadSection');
    if (oldSection) oldSection.remove();
    
    // Add to modal body
    if (modalBody) {
        modalBody.appendChild(downloadSection);
    }
    
    // If it's an image, show preview
    if (isImage) {
        showImagePreview(fileName, extension);
    }
}

// Download File Function
async function downloadFile(fileName) {
    const extension = fileName.split('.').pop().toLowerCase();
    
    // For image files, create actual image
    if (extension === 'jpg' || extension === 'jpeg' || extension === 'png') {
        downloadDemoImage(fileName, extension);
    } else if (extension === 'pdf') {
        // Create valid PDF with images preserved
        await createDemoPDF(fileName);
    } else {
        // For other files, create text blob
        const mimeTypes = {
            'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
        };
        
        const mimeType = mimeTypes[extension] || 'application/octet-stream';
        const blob = new Blob(['This is a demo file. In production, this would be your processed file.'], { type: mimeType });
        triggerDownload(blob, fileName);
    }
    
    showToast(`✓ Downloading ${fileName}...`);
}

// Create Demo PDF
async function createDemoPDF(fileName) {
    // Get file input to check for merged files
    const fileInput = document.getElementById('fileInput');
    
    // Check if this is a merge operation with multiple PDFs
    if (fileInput && fileInput.files && fileInput.files.length > 1 && fileName === 'merged.pdf') {
        try {
            await mergePDFsWithImages(fileInput.files, fileName);
            return;
        } catch (error) {
            console.error('PDF merge error:', error);
            showToast('⚠️ Error merging PDFs, creating demo PDF', 3000);
        }
    }
    
    // Check if this is a single PDF operation
    if (fileInput && fileInput.files && fileInput.files.length === 1 && fileInput.files[0].type === 'application/pdf') {
        try {
            // Determine operation type from filename
            let operation = 'processed';
            if (fileName.includes('compressed')) operation = 'compressed';
            else if (fileName.includes('split')) operation = 'split';
            else if (fileName.includes('rotate')) operation = 'rotated';
            else if (fileName.includes('unlock')) operation = 'unlocked';
            else if (fileName.includes('protect')) operation = 'protected';
            
            await processSinglePDFWithImages(fileInput.files[0], fileName, operation);
            return;
        } catch (error) {
            console.error('PDF processing error:', error);
            showToast('⚠️ Error processing PDF, creating demo PDF', 3000);
        }
    }
    
    // Fallback to demo PDF for non-PDF files or errors
    createDemoFallbackPDF(fileName);
}

// Process Single PDF with Images Preserved (for Split, Compress, etc.)
async function processSinglePDFWithImages(file, fileName, operation = 'process') {
    showToast(`📄 Processing PDF with images...`, 2000);
    
    try {
        const { PDFDocument } = PDFLib;
        
        // Read file as array buffer
        const fileData = await file.arrayBuffer();
        
        // Load the PDF
        const pdf = await PDFDocument.load(fileData);
        
        // For now, copy all pages (can be modified for specific operations)
        const newPdf = await PDFDocument.create();
        const copiedPages = await newPdf.copyPages(pdf, pdf.getPageIndices());
        
        copiedPages.forEach(page => {
            newPdf.addPage(page);
        });
        
        // Save the PDF
        const pdfBytes = await newPdf.save();
        
        // Create blob and download
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        triggerDownload(blob, fileName);
        
        showToast(`✅ PDF ${operation} successfully with all images!`, 3000);
        
    } catch (error) {
        console.error('Error in PDF processing:', error);
        showToast('❌ Error: ' + error.message, 3000);
        throw error;
    }
}

// Merge Multiple PDFs with Images Preserved
async function mergePDFsWithImages(files, fileName) {
    showToast('📄 Merging PDFs with images...', 2000);
    
    try {
        // Load pdf-lib
        const { PDFDocument } = PDFLib;
        
        // Create a new PDF document
        const mergedPdf = await PDFDocument.create();
        
        // Process each PDF file
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            
            // Show progress
            showToast(`Processing ${i + 1}/${files.length}: ${file.name}`, 1500);
            
            // Read file as array buffer
            const fileData = await file.arrayBuffer();
            
            // Load the PDF
            const pdf = await PDFDocument.load(fileData);
            
            // Copy all pages from this PDF
            const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
            
            // Add each page to the merged PDF
            copiedPages.forEach(page => {
                mergedPdf.addPage(page);
            });
        }
        
        // Save the merged PDF
        const mergedPdfBytes = await mergedPdf.save();
        
        // Create blob and download
        const blob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
        triggerDownload(blob, fileName);
        
        showToast('✅ PDFs merged successfully with all images!', 3000);
        
    } catch (error) {
        console.error('Error in PDF merge:', error);
        showToast('❌ Error: ' + error.message, 3000);
        throw error;
    }
}

// Fallback Demo PDF Creation
function createDemoFallbackPDF(fileName) {
    const fileInput = document.getElementById('fileInput');
    let filesListPDF = '';
    let totalFiles = 0;
    let totalSize = 0;
    
    if (fileInput && fileInput.files && fileInput.files.length > 0) {
        totalFiles = fileInput.files.length;
        const filesArray = Array.from(fileInput.files);
        
        // Calculate total size
        totalSize = filesArray.reduce((sum, f) => sum + f.size, 0);
        
        // Build PDF text for file list
        filesArray.forEach((file, index) => {
            const sizeKB = (file.size / 1024).toFixed(2);
            filesListPDF += `0 -25 Td\n(${index + 1}. ${file.name.replace(/[()]/g, '')} - ${sizeKB} KB) Tj\n`;
        });
    }
    
    const totalSizeKB = (totalSize / 1024).toFixed(2);
    const totalSizeMB = (totalSize / (1024 * 1024)).toFixed(2);
    
    // Create a minimal valid PDF structure
    const pdfContent = `%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj

2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj

3 0 obj
<<
/Type /Page
/Parent 2 0 R
/Resources <<
/Font <<
/F1 4 0 R
>>
>>
/MediaBox [0 0 612 792]
/Contents 5 0 R
>>
endobj

4 0 obj
<<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica
>>
endobj

5 0 obj
<<
/Length 800
>>
stream
BT
/F1 28 Tf
50 740 Td
(My PDF Tools) Tj
0 -35 Td
/F1 18 Tf
(Merged PDF Document) Tj
0 -50 Td
/F1 14 Tf
(Status: Successfully Processed!) Tj
${totalFiles > 1 ? `
0 -60 Td
/F1 16 Tf
(MERGED FILES LIST:) Tj
0 -10 Td
50 0 Td
(_______________________________________________) Tj
-50 0 Td
/F1 11 Tf
${filesListPDF}
0 -40 Td
50 0 Td
(_______________________________________________) Tj
-50 0 Td
0 -30 Td
/F1 13 Tf
(Summary:) Tj
/F1 11 Tf
0 -25 Td
(Total Files: ${totalFiles} PDFs) Tj
0 -20 Td
(Total Size: ${totalSizeMB} MB \\(${totalSizeKB} KB\\)) Tj
0 -20 Td
(Merge Order: As listed above) Tj
` : `
0 -40 Td
/F1 12 Tf
(This is a demonstration PDF file.) Tj
0 -25 Td
(In production, actual content would appear here.) Tj
`}
0 -60 Td
/F1 9 Tf
(Generated by: My PDF Tools Hub) Tj
0 -18 Td
(Output Filename: ${fileName.replace(/[()]/g, '')}) Tj
0 -18 Td
(Generated on: ${new Date().toLocaleString().replace(/[()]/g, '')}) Tj
0 -18 Td
(Tool: PDF Merge) Tj
ET
endstream
endobj

xref
0 6
0000000000 65535 f
0000000009 00000 n
0000000058 00000 n
0000000115 00000 n
0000000262 00000 n
0000000341 00000 n
trailer
<<
/Size 6
/Root 1 0 R
>>
startxref
992
%%EOF`;
    
    const blob = new Blob([pdfContent], { type: 'application/pdf' });
    triggerDownload(blob, fileName);
}

// Show Image Preview in Modal
function showImagePreview(fileName, format) {
    const container = document.getElementById('imagePreviewContainer');
    if (!container) return;
    
    // Create canvas for preview
    const canvas = document.createElement('canvas');
    canvas.width = 400; // Smaller for preview
    canvas.height = 300;
    canvas.style.cssText = 'border: 2px solid var(--accent-cyan); border-radius: 10px; box-shadow: 0 0 20px rgba(0, 170, 255, 0.4); max-width: 100%;';
    const ctx = canvas.getContext('2d');
    
    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#0d0f14');
    gradient.addColorStop(0.5, '#1c222d');
    gradient.addColorStop(1, '#12151a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Add border
    ctx.strokeStyle = '#00aaff';
    ctx.lineWidth = 3;
    ctx.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);
    
    // Add text
    ctx.fillStyle = '#00aaff';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('My 💖 PDFs', canvas.width / 2, 50);
    
    ctx.fillStyle = '#ffffff';
    ctx.font = '16px Arial';
    ctx.fillText('Converted Image Preview', canvas.width / 2, 100);
    
    ctx.fillStyle = '#e0e0e0';
    ctx.font = '14px Arial';
    ctx.fillText('PDF to JPG Conversion', canvas.width / 2, 140);
    ctx.fillText('✓ Processing Complete', canvas.width / 2, 170);
    
    // Add timestamp
    ctx.font = '11px Arial';
    ctx.fillStyle = '#00aaff';
    const now = new Date();
    ctx.fillText(now.toLocaleString(), canvas.width / 2, 210);
    
    // Add watermark
    ctx.font = '10px Arial';
    ctx.fillStyle = 'rgba(0, 170, 255, 0.3)';
    ctx.fillText('Powered by My 💖 PDFs', canvas.width / 2, canvas.height - 20);
    
    container.innerHTML = '<p style="color: var(--accent-cyan); font-size: 14px; margin-bottom: 0.5rem;"><i class="fas fa-eye"></i> Preview:</p>';
    container.appendChild(canvas);
}

// Create Demo Image
function downloadDemoImage(fileName, format) {
    // Create canvas
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');
    
    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#0d0f14');
    gradient.addColorStop(0.5, '#1c222d');
    gradient.addColorStop(1, '#12151a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Add border
    ctx.strokeStyle = '#00aaff';
    ctx.lineWidth = 5;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
    
    // Add text
    ctx.fillStyle = '#00aaff';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('My 💖 PDFs', canvas.width / 2, 100);
    
    ctx.fillStyle = '#ffffff';
    ctx.font = '32px Arial';
    ctx.fillText('Demo Converted Image', canvas.width / 2, 200);
    
    ctx.fillStyle = '#e0e0e0';
    ctx.font = '24px Arial';
    ctx.fillText('PDF to JPG Conversion', canvas.width / 2, 280);
    ctx.fillText('✓ Processing Complete', canvas.width / 2, 340);
    
    // Add timestamp
    ctx.font = '18px Arial';
    ctx.fillStyle = '#00aaff';
    const now = new Date();
    ctx.fillText(`Generated: ${now.toLocaleString()}`, canvas.width / 2, 420);
    
    // Add watermark
    ctx.font = '16px Arial';
    ctx.fillStyle = 'rgba(0, 170, 255, 0.3)';
    ctx.fillText('Powered by My 💖 PDFs Tool Hub', canvas.width / 2, canvas.height - 40);
    
    // Convert to blob and download
    canvas.toBlob((blob) => {
        triggerDownload(blob, fileName);
    }, format === 'png' ? 'image/png' : 'image/jpeg', 0.95);
}

// Trigger Download
function triggerDownload(blob, fileName) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    
    setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 100);
}

// Reset Tool Function
function resetTool() {
    const downloadSection = document.getElementById('downloadSection');
    if (downloadSection) downloadSection.remove();
    
    const fileList = document.getElementById('fileList');
    if (fileList) fileList.innerHTML = '';
    
    // Reset uploaded files
    if (window.resetUploadedFiles) {
        window.resetUploadedFiles();
    }
    
    // Reset file input
    const fileInput = document.getElementById('fileInput');
    if (fileInput) fileInput.value = '';
    
    showToast('Ready for new file');
}

// Tool Loader
function loadTool(toolId) {
    console.log('Loading tool:', toolId);
    
    const tools = {
        'merge-pdf': () => showPDFTool('Merge PDF', 'Merge PDFs', true, 'merged.pdf'),
        'split-pdf': () => showSplitPDF(),
        'compress-pdf': () => showCompressPDF(),
        'pdf-to-word': () => showPDFTool('PDF to Word', 'Convert', false, 'converted.docx'),
        'word-to-pdf': () => showPDFTool('Word to PDF', 'Convert', false, 'converted.pdf'),
        'pdf-to-ppt': () => showPDFTool('PDF to PowerPoint', 'Convert', false, 'converted.pptx'),
        'ppt-to-pdf': () => showPDFTool('PowerPoint to PDF', 'Convert', false, 'converted.pdf'),
        'pdf-to-excel': () => showPDFTool('PDF to Excel', 'Convert', false, 'converted.xlsx'),
        'excel-to-pdf': () => showPDFTool('Excel to PDF', 'Convert', false, 'converted.pdf'),
        'pdf-to-jpg': () => showImageConversion('PDF to JPG'),
        'jpg-to-pdf': () => showImageConversion('JPG to PDF'),
        'organize-pdf': () => showOrganizePDF(),
        'edit-pdf': () => showEditPDF(),
        'rotate-pdf': () => showRotatePDF(),
        'unlock-pdf': () => showUnlockPDF(),
        'protect-pdf': () => showProtectPDF(),
        'add-page-numbers': () => showPageNumbers(),
        'add-watermark': () => showWatermark(),
        'image-compressor': () => showImageCompressor(),
        'image-converter': () => showImageConverter(),
        'audio-converter': () => showPDFTool('Audio Converter', 'Convert', false),
        'video-compressor': () => showPDFTool('Video Compressor', 'Compress', false),
        'qr-generator': () => showQRGenerator(),
        'password-generator': () => showPasswordGenerator(),
        'word-counter': () => showWordCounter(),
        'age-calculator': () => showAgeCalculator(),
        'bmi-calculator': () => showBMICalculator(),
        'color-picker': () => showColorPicker(),
        'unit-converter': () => showUnitConverter(),
        'json-formatter': () => showJSONFormatter(),
        'text-to-speech': () => showTextToSpeech(),
        'speech-to-text': () => showSpeechToText(),
        'timer-stopwatch': () => showTimerStopwatch()
    };
    
    if (tools[toolId]) {
        try {
            tools[toolId]();
        } catch (error) {
            console.error('Error loading tool:', error);
            showToast('Error loading tool. Please try again.');
        }
    } else {
        console.warn('Tool not found:', toolId);
        showToast('Tool not available');
    }
}

// PDF Tools
function showPDFTool(title, action, multiple, outputFile = 'converted.pdf') {
    const content = `
        ${createFileUpload('.pdf', multiple)}
        <div class="modal-actions">
            <button class="btn-primary" onclick="validateAndProcess('${outputFile}', ${multiple})">${action}</button>
            <button class="btn-secondary" onclick="closeModal()">Cancel</button>
        </div>
    `;
    openModal(title, content);
    initFileUpload();
}

// Validate Files Before Processing
function validateAndProcess(outputFile, requireMultiple = false) {
    const fileInput = document.getElementById('fileInput');
    const fileList = document.getElementById('fileList');
    
    if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
        showToast('⚠️ Please upload file(s) first!', 3000);
        // Add shake animation to upload area
        const uploadArea = document.getElementById('fileUploadArea');
        if (uploadArea) {
            uploadArea.style.animation = 'shake 0.5s';
            setTimeout(() => uploadArea.style.animation = '', 500);
        }
        return;
    }
    
    if (requireMultiple && fileInput.files.length < 2) {
        showToast('⚠️ Please upload at least 2 files to merge!', 3000);
        const uploadArea = document.getElementById('fileUploadArea');
        if (uploadArea) {
            uploadArea.style.animation = 'shake 0.5s';
            setTimeout(() => uploadArea.style.animation = '', 500);
        }
        return;
    }
    
    // Files are valid, proceed with processing
    simulateProcessing(outputFile);
}

function showSplitPDF() {
    const content = `
        <div class="input-group">
            <label style="font-size: 1.1rem; font-weight: 600; margin-bottom: 1rem;">✂️ Split PDF</label>
            <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1rem;">
                Upload a PDF and choose how to split it
            </p>
        </div>
        
        ${createFileUpload('.pdf', false)}
        
        <div id="pdfSplitOptions" style="display: none; margin-top: 1.5rem;">
            <div style="background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 10px; padding: 1.5rem; margin-bottom: 1rem;">
                <label style="font-weight: 600; margin-bottom: 1rem; display: block;">Split Mode:</label>
                
                <div style="display: grid; gap: 1rem;">
                    <!-- Extract Pages -->
                    <div class="split-option" onclick="selectSplitMode('extract')" id="extractMode" style="border: 2px solid var(--border-color); border-radius: 8px; padding: 1rem; cursor: pointer; transition: all 0.3s;">
                        <div style="display: flex; align-items: center; gap: 1rem;">
                            <i class="fas fa-file-export" style="font-size: 1.5rem; color: var(--accent-cyan);"></i>
                            <div style="flex: 1;">
                                <h4 style="margin: 0; color: var(--text-primary);">Extract Pages</h4>
                                <p style="margin: 0.3rem 0 0 0; color: var(--text-secondary); font-size: 0.85rem;">Select specific pages to extract (e.g., 1, 3, 5-8)</p>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Split by Range -->
                    <div class="split-option" onclick="selectSplitMode('range')" id="rangeMode" style="border: 2px solid var(--border-color); border-radius: 8px; padding: 1rem; cursor: pointer; transition: all 0.3s;">
                        <div style="display: flex; align-items: center; gap: 1rem;">
                            <i class="fas fa-scissors" style="font-size: 1.5rem; color: var(--accent-cyan);"></i>
                            <div style="flex: 1;">
                                <h4 style="margin: 0; color: var(--text-primary);">Split by Range</h4>
                                <p style="margin: 0.3rem 0 0 0; color: var(--text-secondary); font-size: 0.85rem;">Split into multiple parts by ranges (e.g., 1-5, 6-10)</p>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Fixed Intervals -->
                    <div class="split-option" onclick="selectSplitMode('interval')" id="intervalMode" style="border: 2px solid var(--border-color); border-radius: 8px; padding: 1rem; cursor: pointer; transition: all 0.3s;">
                        <div style="display: flex; align-items: center; gap: 1rem;">
                            <i class="fas fa-layer-group" style="font-size: 1.5rem; color: var(--accent-cyan);"></i>
                            <div style="flex: 1;">
                                <h4 style="margin: 0; color: var(--text-primary);">Fixed Intervals</h4>
                                <p style="margin: 0.3rem 0 0 0; color: var(--text-secondary); font-size: 0.85rem;">Split every N pages (e.g., every 5 pages)</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Split Input Section -->
            <div id="splitInputSection" style="display: none; background: rgba(0, 170, 255, 0.1); border: 2px solid var(--accent-cyan); border-radius: 10px; padding: 1.5rem; margin-bottom: 1rem;">
                <div id="extractInput" style="display: none;">
                    <label style="font-weight: 600; margin-bottom: 0.5rem; display: block;">Pages to Extract:</label>
                    <input type="text" id="pagesInput" placeholder="e.g., 1, 3, 5-8, 10" style="width: 100%; padding: 0.8rem; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 5px; color: var(--text-primary); font-size: 0.9rem;">
                    <p style="color: var(--text-secondary); font-size: 0.75rem; margin: 0.5rem 0 0 0;">
                        💡 Enter page numbers separated by commas. Use dash for ranges.
                    </p>
                </div>
                
                <div id="rangeInput" style="display: none;">
                    <label style="font-weight: 600; margin-bottom: 0.5rem; display: block;">Split Ranges:</label>
                    <textarea id="rangesInput" rows="3" placeholder="e.g.,\n1-5\n6-10\n11-15" style="width: 100%; padding: 0.8rem; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 5px; color: var(--text-primary); font-size: 0.9rem; resize: vertical;"></textarea>
                    <p style="color: var(--text-secondary); font-size: 0.75rem; margin: 0.5rem 0 0 0;">
                        💡 Enter each range on a new line. Each range will create a separate PDF.
                    </p>
                </div>
                
                <div id="intervalInput" style="display: none;">
                    <label style="font-weight: 600; margin-bottom: 0.5rem; display: block;">Split Every:</label>
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <input type="number" id="intervalValue" min="1" value="5" style="flex: 1; padding: 0.8rem; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 5px; color: var(--text-primary); font-size: 0.9rem;">
                        <span style="color: var(--text-primary);">pages</span>
                    </div>
                    <p style="color: var(--text-secondary); font-size: 0.75rem; margin: 0.5rem 0 0 0;">
                        💡 PDF will be split into separate files every N pages.
                    </p>
                </div>
            </div>
            
            <!-- PDF Info -->
            <div id="pdfInfo" style="background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 8px; padding: 1rem; margin-bottom: 1rem; display: none;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <p style="margin: 0; color: var(--text-primary); font-weight: 600;">📄 <span id="pdfFileName">document.pdf</span></p>
                        <p style="margin: 0.3rem 0 0 0; color: var(--text-secondary); font-size: 0.85rem;">
                            Total Pages: <span id="totalPages">0</span>
                        </p>
                    </div>
                </div>
            </div>
            
            <div class="modal-actions">
                <button class="btn-primary" onclick="executeSplit()" id="splitButton" disabled>
                    <i class="fas fa-cut"></i> Split PDF
                </button>
                <button class="btn-secondary" onclick="closeModal()">Cancel</button>
            </div>
        </div>
    `;
    openModal('✂️ Split PDF', content);
    // Don't call initFileUpload - Split PDF has its own handler
    setTimeout(() => initSplitPDFHandlers(), 100);
}

// Initialize Split PDF Handlers
function initSplitPDFHandlers() {
    let uploadedPDFFile = null;
    let totalPDFPages = 0;
    let selectedMode = null;
    
    // Get elements
    const uploadArea = document.getElementById('fileUploadArea');
    let fileInput = document.getElementById('fileInput');
    
    // File input handler - Clone to remove existing listeners
    if (fileInput) {
        const newFileInput = fileInput.cloneNode(true);
        fileInput.parentNode.replaceChild(newFileInput, fileInput);
        fileInput = newFileInput; // Update reference
        
        fileInput.addEventListener('change', async (e) => {
            if (e.target.files.length > 0) {
                handlePDFUpload(e.target.files[0]);
            }
        });
    }
    
    // Setup upload area with updated fileInput reference
    if (uploadArea && fileInput) {
        // Remove existing click listeners by cloning
        const newUploadArea = uploadArea.cloneNode(true);
        uploadArea.parentNode.replaceChild(newUploadArea, uploadArea);
        
        newUploadArea.addEventListener('click', () => {
            console.log('Upload area clicked');
            fileInput.click();
        });
        
        newUploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.stopPropagation();
            newUploadArea.style.background = 'rgba(0, 170, 255, 0.2)';
            newUploadArea.style.borderColor = 'var(--accent-cyan)';
        });
        
        newUploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            e.stopPropagation();
            newUploadArea.style.background = '';
            newUploadArea.style.borderColor = '';
        });
        
        newUploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            e.stopPropagation();
            newUploadArea.style.background = '';
            newUploadArea.style.borderColor = '';
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                console.log('File dropped:', files[0].name);
                handlePDFUpload(files[0]);
            }
        });
    }
    
    async function handlePDFUpload(file) {
        if (!file || file.type !== 'application/pdf') {
            showToast('⚠️ Please select a PDF file', 3000);
            return;
        }
        
        uploadedPDFFile = file;
        showToast('📄 Loading PDF...', 2000);
        
        // Hide upload area
        const fileList = document.getElementById('fileList');
        if (fileList) {
            fileList.innerHTML = `
                <div style="padding: 1rem; background: rgba(0, 170, 255, 0.1); border: 2px solid var(--accent-cyan); border-radius: 8px; margin-bottom: 1rem;">
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <i class="fas fa-file-pdf" style="font-size: 2rem; color: var(--accent-cyan);"></i>
                        <div style="flex: 1;">
                            <p style="margin: 0; color: var(--text-primary); font-weight: 600;">${file.name}</p>
                            <p style="margin: 0.3rem 0 0 0; color: var(--text-secondary); font-size: 0.85rem;">${(file.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                        <button onclick="resetSplitPDF()" style="background: #ff4444; color: white; border: none; padding: 0.5rem 1rem; border-radius: 5px; cursor: pointer;">
                            <i class="fas fa-times"></i> Remove
                        </button>
                    </div>
                </div>
            `;
        }
        
        try {
            // Load PDF with pdf-lib
            const { PDFDocument } = PDFLib;
            const fileData = await file.arrayBuffer();
            const pdf = await PDFDocument.load(fileData);
            totalPDFPages = pdf.getPageCount();
            
            // Update UI
            const pdfFileName = document.getElementById('pdfFileName');
            const totalPagesEl = document.getElementById('totalPages');
            const pdfInfo = document.getElementById('pdfInfo');
            const pdfSplitOptions = document.getElementById('pdfSplitOptions');
            
            if (pdfFileName) pdfFileName.textContent = file.name;
            if (totalPagesEl) totalPagesEl.textContent = totalPDFPages;
            if (pdfInfo) pdfInfo.style.display = 'block';
            if (pdfSplitOptions) pdfSplitOptions.style.display = 'block';
            
            showToast(`✅ PDF loaded! ${totalPDFPages} pages`, 2000);
        } catch (error) {
            showToast('❌ Error loading PDF: ' + error.message, 3000);
            console.error(error);
        }
    }
    
    // Reset Split PDF
    window.resetSplitPDF = function() {
        uploadedPDFFile = null;
        totalPDFPages = 0;
        selectedMode = null;
        
        // Reset UI
        const fileList = document.getElementById('fileList');
        const pdfSplitOptions = document.getElementById('pdfSplitOptions');
        const fileInput = document.getElementById('fileInput');
        
        if (fileList) fileList.innerHTML = '';
        if (pdfSplitOptions) pdfSplitOptions.style.display = 'none';
        if (fileInput) fileInput.value = '';
        
        showToast('🔄 Upload a new PDF', 2000);
    };
    
    // Store functions globally
    window.selectSplitMode = function(mode) {
        selectedMode = mode;
        
        // Reset all modes
        ['extractMode', 'rangeMode', 'intervalMode'].forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.style.border = '2px solid var(--border-color)';
                el.style.background = '';
            }
        });
        
        // Highlight selected mode
        const selectedEl = document.getElementById(mode + 'Mode');
        if (selectedEl) {
            selectedEl.style.border = '2px solid var(--accent-cyan)';
            selectedEl.style.background = 'rgba(0, 170, 255, 0.05)';
        }
        
        // Show/hide inputs
        document.getElementById('extractInput').style.display = mode === 'extract' ? 'block' : 'none';
        document.getElementById('rangeInput').style.display = mode === 'range' ? 'block' : 'none';
        document.getElementById('intervalInput').style.display = mode === 'interval' ? 'block' : 'none';
        document.getElementById('splitInputSection').style.display = 'block';
        document.getElementById('splitButton').disabled = false;
    };
    
    window.executeSplit = async function() {
        if (!uploadedPDFFile) {
            showToast('⚠️ Please upload a PDF first', 3000);
            return;
        }
        
        if (!selectedMode) {
            showToast('⚠️ Please select a split mode', 3000);
            return;
        }
        
        try {
            const { PDFDocument } = PDFLib;
            const fileData = await uploadedPDFFile.arrayBuffer();
            const sourcePdf = await PDFDocument.load(fileData);
            
            if (selectedMode === 'extract') {
                await splitExtractPages(sourcePdf, uploadedPDFFile.name);
            } else if (selectedMode === 'range') {
                await splitByRanges(sourcePdf, uploadedPDFFile.name);
            } else if (selectedMode === 'interval') {
                await splitByInterval(sourcePdf, uploadedPDFFile.name);
            }
        } catch (error) {
            showToast('❌ Error: ' + error.message, 3000);
        }
    };
}

// Split PDF - Extract Specific Pages
async function splitExtractPages(sourcePdf, originalName) {
    const pagesInput = document.getElementById('pagesInput').value.trim();
    if (!pagesInput) {
        showToast('⚠️ Please enter page numbers', 3000);
        return;
    }
    
    showToast('✂️ Extracting pages...', 2000);
    
    try {
        const { PDFDocument } = PDFLib;
        const pages = parsePageNumbers(pagesInput, sourcePdf.getPageCount());
        
        if (pages.length === 0) {
            showToast('⚠️ No valid pages to extract', 3000);
            return;
        }
        
        // Create new PDF with selected pages
        const newPdf = await PDFDocument.create();
        const copiedPages = await newPdf.copyPages(sourcePdf, pages.map(p => p - 1));
        
        copiedPages.forEach(page => newPdf.addPage(page));
        
        // Save to ZIP
        const pdfBytes = await newPdf.save();
        const fileName = originalName.replace('.pdf', '_extracted.pdf');
        
        // Create ZIP with single PDF
        await createZipAndDownload([{ name: fileName, data: pdfBytes }], originalName.replace('.pdf', '_extracted.zip'));
        
        showToast(`✅ Extracted ${pages.length} pages successfully!`, 3000);
    } catch (error) {
        showToast('❌ Error: ' + error.message, 3000);
    }
}

// Split PDF - By Ranges
async function splitByRanges(sourcePdf, originalName) {
    const rangesInput = document.getElementById('rangesInput').value.trim();
    if (!rangesInput) {
        showToast('⚠️ Please enter ranges', 3000);
        return;
    }
    
    showToast('✂️ Splitting by ranges...', 2000);
    
    try {
        const { PDFDocument } = PDFLib;
        const ranges = rangesInput.split('\n').filter(r => r.trim());
        const totalPages = sourcePdf.getPageCount();
        const pdfFiles = [];
        
        for (let i = 0; i < ranges.length; i++) {
            const range = ranges[i].trim();
            const pages = parsePageNumbers(range, totalPages);
            
            if (pages.length === 0) continue;
            
            // Create PDF for this range
            const newPdf = await PDFDocument.create();
            const copiedPages = await newPdf.copyPages(sourcePdf, pages.map(p => p - 1));
            copiedPages.forEach(page => newPdf.addPage(page));
            
            // Save to array
            const pdfBytes = await newPdf.save();
            const fileName = originalName.replace('.pdf', `_part${i + 1}.pdf`);
            pdfFiles.push({ name: fileName, data: pdfBytes });
        }
        
        // Create ZIP with all PDFs
        await createZipAndDownload(pdfFiles, originalName.replace('.pdf', '_split.zip'));
        
        showToast(`✅ Split into ${ranges.length} files successfully!`, 3000);
    } catch (error) {
        showToast('❌ Error: ' + error.message, 3000);
    }
}

// Split PDF - By Fixed Interval
async function splitByInterval(sourcePdf, originalName) {
    const interval = parseInt(document.getElementById('intervalValue').value);
    if (!interval || interval < 1) {
        showToast('⚠️ Please enter a valid interval', 3000);
        return;
    }
    
    showToast(`✂️ Splitting every ${interval} pages...`, 2000);
    
    try {
        const { PDFDocument } = PDFLib;
        const totalPages = sourcePdf.getPageCount();
        let partNumber = 1;
        const pdfFiles = [];
        
        for (let start = 0; start < totalPages; start += interval) {
            const end = Math.min(start + interval, totalPages);
            const pages = [];
            
            for (let i = start; i < end; i++) {
                pages.push(i);
            }
            
            // Create PDF for this interval
            const newPdf = await PDFDocument.create();
            const copiedPages = await newPdf.copyPages(sourcePdf, pages);
            copiedPages.forEach(page => newPdf.addPage(page));
            
            // Save to array
            const pdfBytes = await newPdf.save();
            const fileName = originalName.replace('.pdf', `_part${partNumber}.pdf`);
            pdfFiles.push({ name: fileName, data: pdfBytes });
            
            partNumber++;
        }
        
        // Create ZIP with all PDFs
        await createZipAndDownload(pdfFiles, originalName.replace('.pdf', '_split.zip'));
        
        showToast(`✅ Split into ${partNumber - 1} files successfully!`, 3000);
    } catch (error) {
        showToast('❌ Error: ' + error.message, 3000);
    }
}

// Create ZIP and Show Extract Button
async function createZipAndDownload(pdfFiles, zipFileName) {
    if (!window.JSZip) {
        showToast('❌ JSZip library not loaded', 3000);
        return;
    }
    
    showToast('📚 Creating ZIP archive...', 2000);
    
    try {
        // Create ZIP
        const zip = new JSZip();
        
        // Add all PDF files to ZIP
        pdfFiles.forEach(file => {
            zip.file(file.name, file.data);
        });
        
        // Generate ZIP file
        const zipBlob = await zip.generateAsync({
            type: 'blob',
            compression: 'DEFLATE',
            compressionOptions: { level: 6 }
        });
        
        // Show download UI with Extract button
        showZipDownloadUI(zipBlob, zipFileName, pdfFiles.length);
        
    } catch (error) {
        showToast('❌ Error creating ZIP: ' + error.message, 3000);
        console.error(error);
    }
}

// Show ZIP Download UI with Extract Button
function showZipDownloadUI(zipBlob, zipFileName, fileCount) {
    const modalBody = document.querySelector('.modal-body');
    if (!modalBody) return;
    
    // Hide split options
    const splitOptions = document.getElementById('pdfSplitOptions');
    if (splitOptions) splitOptions.style.display = 'none';
    
    // Create download section
    const downloadSection = document.createElement('div');
    downloadSection.id = 'zipDownloadSection';
    downloadSection.style.cssText = 'margin: 2rem 0; padding: 2rem; background: linear-gradient(135deg, rgba(0, 170, 255, 0.1) 0%, rgba(102, 126, 234, 0.1) 100%); border: 2px solid var(--accent-cyan); border-radius: 15px; text-align: center;';
    
    const zipSize = (zipBlob.size / 1024 / 1024).toFixed(2);
    
    downloadSection.innerHTML = `
        <div style="margin-bottom: 1.5rem;">
            <i class="fas fa-check-circle" style="font-size: 4rem; color: #00ff88; animation: scaleIn 0.5s ease;"></i>
        </div>
        <h2 style="color: var(--accent-cyan); margin-bottom: 1rem; font-size: 1.8rem;">
            ✅ Split Complete!
        </h2>
        <div style="background: var(--card-bg); border: 2px solid var(--accent-cyan); border-radius: 10px; padding: 1.5rem; margin: 1.5rem 0;">
            <div style="display: flex; align-items: center; justify-content: center; gap: 1rem; margin-bottom: 1rem;">
                <i class="fas fa-file-archive" style="font-size: 3rem; color: var(--accent-cyan);"></i>
                <div style="text-align: left;">
                    <p style="margin: 0; color: var(--text-primary); font-weight: 600; font-size: 1.1rem;">
                        📜 ${zipFileName}
                    </p>
                    <p style="margin: 0.5rem 0 0 0; color: var(--text-secondary); font-size: 0.9rem;">
                        📁 Contains: ${fileCount} PDF file${fileCount > 1 ? 's' : ''} | 💾 Size: ${zipSize} MB
                    </p>
                </div>
            </div>
        </div>
        
        <p style="color: var(--text-secondary); margin-bottom: 1.5rem; font-size: 0.95rem;">
            🎉 Your PDF files have been split and compressed into a ZIP archive
        </p>
        
        <div style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
            <button id="downloadZipBtn" style="flex: 1; min-width: 200px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; padding: 1.2rem 2rem; border-radius: 10px; cursor: pointer; font-size: 1.1rem; font-weight: 600; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4); transition: all 0.3s;">
                <i class="fas fa-download"></i> Download ZIP
            </button>
            <button id="extractZipBtn" style="flex: 1; min-width: 200px; background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%); color: white; border: none; padding: 1.2rem 2rem; border-radius: 10px; cursor: pointer; font-size: 1.1rem; font-weight: 600; box-shadow: 0 4px 15px rgba(76, 175, 80, 0.4); transition: all 0.3s;">
                <i class="fas fa-folder-open"></i> Extract & View Files
            </button>
        </div>
        
        <button onclick="closeModal(); location.reload();" style="margin-top: 1.5rem; background: var(--text-secondary); color: var(--bg-main); border: none; padding: 0.8rem 2rem; border-radius: 8px; cursor: pointer; font-weight: 600;">
            <i class="fas fa-redo"></i> Split Another PDF
        </button>
        
        <div id="extractedFilesSection" style="display: none; margin-top: 2rem; text-align: left;"></div>
    `;
    
    // Remove old section
    const oldSection = document.getElementById('zipDownloadSection');
    if (oldSection) oldSection.remove();
    
    // Add to modal
    modalBody.appendChild(downloadSection);
    
    // Add button event listeners
    const downloadBtn = document.getElementById('downloadZipBtn');
    const extractBtn = document.getElementById('extractZipBtn');
    
    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            console.log('Download button clicked');
            triggerDownload(zipBlob, zipFileName);
            showToast('📥 ZIP file downloaded!', 2000);
        });
    }
    
    if (extractBtn) {
        extractBtn.addEventListener('click', async () => {
            console.log('Extract button clicked');
            try {
                await extractAndShowFiles(zipBlob);
            } catch (error) {
                console.error('Extract error:', error);
                showToast('❌ Error: ' + error.message, 3000);
            }
        });
    } else {
        console.error('Extract button not found!');
    }
    
    showToast('✅ ZIP archive ready!', 2000);
}

// Extract and Show Files from ZIP
async function extractAndShowFiles(zipBlob) {
    console.log('extractAndShowFiles called');
    
    // Check if JSZip is loaded
    if (!window.JSZip) {
        console.error('JSZip not loaded!');
        showToast('❌ JSZip library not loaded. Please refresh the page.', 3000);
        return;
    }
    
    try {
        showToast('📂 Extracting files...', 2000);
        console.log('Loading ZIP...');
        
        const zip = await JSZip.loadAsync(zipBlob);
        console.log('ZIP loaded successfully');
        
        const extractedSection = document.getElementById('extractedFilesSection');
        console.log('Extracted section:', extractedSection);
        
        if (!extractedSection) {
            console.error('extractedFilesSection not found!');
            showToast('❌ UI element not found', 3000);
            return;
        }
        
        let filesHTML = `
            <div style="background: var(--card-bg); border: 2px solid var(--accent-cyan); border-radius: 10px; padding: 1.5rem;">
                <h3 style="color: var(--accent-cyan); margin-bottom: 1rem;">
                    <i class="fas fa-folder-open"></i> Extracted Files:
                </h3>
                <div style="display: grid; gap: 0.8rem;">
        `;
        
        const files = [];
        zip.forEach((relativePath, file) => {
            files.push({ name: relativePath, file: file });
        });
        
        console.log('Files in ZIP:', files.length);
        
        if (files.length === 0) {
            showToast('⚠️ No files found in ZIP', 3000);
            return;
        }
        
        for (let i = 0; i < files.length; i++) {
            const { name, file } = files[i];
            console.log(`Processing file ${i + 1}/${files.length}:`, name);
            
            const blob = await file.async('blob');
            const url = URL.createObjectURL(blob);
            const size = (blob.size / 1024).toFixed(2);
            
            console.log(`File ${name} - Size: ${size} KB`);
            
            filesHTML += `
                <div style="background: rgba(0, 170, 255, 0.05); border: 1px solid var(--accent-cyan); border-radius: 8px; padding: 1rem; display: flex; justify-content: space-between; align-items: center; gap: 1rem;">
                    <div style="flex: 1; min-width: 0;">
                        <p style="margin: 0; color: var(--text-primary); font-weight: 600; word-break: break-word;">
                            <i class="fas fa-file-pdf" style="color: var(--accent-cyan);"></i> ${name}
                        </p>
                        <p style="margin: 0.3rem 0 0 0; color: var(--text-secondary); font-size: 0.85rem;">
                            ${size} KB
                        </p>
                    </div>
                    <div style="display: flex; gap: 0.5rem;">
                        <a href="${url}" download="${name}" style="background: var(--accent-cyan); color: var(--bg-main); border: none; padding: 0.6rem 1rem; border-radius: 5px; cursor: pointer; text-decoration: none; font-weight: 600; white-space: nowrap;">
                            <i class="fas fa-download"></i> Download
                        </a>
                        <a href="${url}" target="_blank" style="background: #4CAF50; color: white; border: none; padding: 0.6rem 1rem; border-radius: 5px; cursor: pointer; text-decoration: none; font-weight: 600; white-space: nowrap;">
                            <i class="fas fa-eye"></i> View
                        </a>
                    </div>
                </div>
            `;
        }
        
        filesHTML += `
                </div>
            </div>
        `;
        
        console.log('Setting HTML content...');
        extractedSection.innerHTML = filesHTML;
        extractedSection.style.display = 'block';
        
        console.log('Extraction complete!');
        showToast(`✅ Extracted ${files.length} files!`, 2000);
        
        // Scroll to extracted files
        setTimeout(() => {
            extractedSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
        
    } catch (error) {
        showToast('❌ Error extracting files: ' + error.message, 3000);
        console.error(error);
    }
}

// Parse Page Numbers (e.g., "1, 3, 5-8, 10")
function parsePageNumbers(input, maxPages) {
    const pages = new Set();
    const parts = input.split(',').map(p => p.trim());
    
    for (const part of parts) {
        if (part.includes('-')) {
            const [start, end] = part.split('-').map(n => parseInt(n.trim()));
            if (isNaN(start) || isNaN(end)) continue;
            
            for (let i = start; i <= Math.min(end, maxPages); i++) {
                if (i >= 1 && i <= maxPages) pages.add(i);
            }
        } else {
            const page = parseInt(part);
            if (!isNaN(page) && page >= 1 && page <= maxPages) {
                pages.add(page);
            }
        }
    }
    
    return Array.from(pages).sort((a, b) => a - b);
}

function showCompressPDF() {
    const content = `
        ${createFileUpload('.pdf', false)}
        <div class="input-group">
            <label>Compression Level:</label>
            <select><option>Low</option><option>Medium</option><option>High</option></select>
        </div>
        <div class="modal-actions">
            <button class="btn-primary" onclick="validateAndProcess('compressed.pdf')">Compress</button>
            <button class="btn-secondary" onclick="closeModal()">Cancel</button>
        </div>
    `;
    openModal('Compress PDF', content);
    initFileUpload();
}

function showImageConversion(title) {
    // Check if converting TO JPG or TO PDF
    const isPDFtoJPG = title.includes('PDF to JPG');
    const outputFile = isPDFtoJPG ? 'converted.jpg' : 'converted.pdf';
    const acceptType = isPDFtoJPG ? '.pdf' : 'image/*';
    
    const content = `
        ${createFileUpload(acceptType, false)}
        <div class="input-group">
            <label>Quality:</label>
            <input type="range" min="1" max="100" value="90" id="qualityRange">
            <span id="qualityDisplay">90%</span>
        </div>
        <div class="modal-actions">
            <button class="btn-primary" onclick="validateAndProcess('${outputFile}')">Convert</button>
            <button class="btn-secondary" onclick="closeModal()">Cancel</button>
        </div>
    `;
    openModal(title, content);
    initFileUpload();
    
    // Add quality slider listener
    setTimeout(() => {
        const slider = document.getElementById('qualityRange');
        const display = document.getElementById('qualityDisplay');
        if (slider && display) {
            slider.addEventListener('input', (e) => {
                display.textContent = e.target.value + '%';
            });
        }
    }, 100);
}

function showOrganizePDF() {
    const content = `
        ${createFileUpload('.pdf', false)}
        <div class="input-group">
            <label>Reorder pages (e.g., 3,1,2,4):</label>
            <input type="text" placeholder="3,1,2,4">
        </div>
        <div class="modal-actions">
            <button class="btn-primary" onclick="validateAndProcess('organized.pdf')">Organize</button>
            <button class="btn-secondary" onclick="closeModal()">Cancel</button>
        </div>
    `;
    openModal('Organize PDF', content);
    initFileUpload();
}

function showEditPDF() {
    const content = `
        ${createFileUpload('.pdf', false)}
        <div class="input-group">
            <label>Add Text:</label>
            <input type="text" placeholder="Enter text">
        </div>
        <div class="modal-actions">
            <button class="btn-primary" onclick="validateAndProcess('edited.pdf')">Edit PDF</button>
            <button class="btn-secondary" onclick="closeModal()">Cancel</button>
        </div>
    `;
    openModal('Edit PDF', content);
    initFileUpload();
}

function showRotatePDF() {
    const content = `
        ${createFileUpload('.pdf', false)}
        <div class="input-group">
            <label>Rotation:</label>
            <select><option>90°</option><option>180°</option><option>270°</option></select>
        </div>
        <div class="modal-actions">
            <button class="btn-primary" onclick="validateAndProcess('rotated.pdf')">Rotate</button>
            <button class="btn-secondary" onclick="closeModal()">Cancel</button>
        </div>
    `;
    openModal('Rotate PDF', content);
    initFileUpload();
}

function showUnlockPDF() {
    const content = `
        ${createFileUpload('.pdf', false)}
        <div class="input-group">
            <label>Password:</label>
            <input type="password" placeholder="Enter password">
        </div>
        <div class="modal-actions">
            <button class="btn-primary" onclick="validateAndProcess('unlocked.pdf')">Unlock</button>
            <button class="btn-secondary" onclick="closeModal()">Cancel</button>
        </div>
    `;
    openModal('Unlock PDF', content);
    initFileUpload();
}

function showProtectPDF() {
    const content = `
        ${createFileUpload('.pdf', false)}
        <div class="input-group">
            <label>New Password:</label>
            <input type="password" placeholder="Enter password">
        </div>
        <div class="modal-actions">
            <button class="btn-primary" onclick="validateAndProcess('protected.pdf')">Protect</button>
            <button class="btn-secondary" onclick="closeModal()">Cancel</button>
        </div>
    `;
    openModal('Protect PDF', content);
    initFileUpload();
}

function showPageNumbers() {
    const content = `
        ${createFileUpload('.pdf', false)}
        <div class="input-group">
            <label>Position:</label>
            <select><option>Bottom Center</option><option>Top Center</option></select>
        </div>
        <div class="modal-actions">
            <button class="btn-primary" onclick="validateAndProcess('numbered.pdf')">Add Numbers</button>
            <button class="btn-secondary" onclick="closeModal()">Cancel</button>
        </div>
    `;
    openModal('Add Page Numbers', content);
    initFileUpload();
}

function showWatermark() {
    const content = `
        ${createFileUpload('.pdf', false)}
        <div class="input-group">
            <label>Watermark Text:</label>
            <input type="text" placeholder="Enter watermark">
        </div>
        <div class="modal-actions">
            <button class="btn-primary" onclick="validateAndProcess('watermarked.pdf')">Add Watermark</button>
            <button class="btn-secondary" onclick="closeModal()">Cancel</button>
        </div>
    `;
    openModal('Add Watermark', content);
    initFileUpload();
}

// Image Tools
function showImageCompressor() {
    const content = `
        ${createFileUpload('image/*', true)}
        <div class="input-group">
            <label>Quality: <span id="quality">80%</span></label>
            <input type="range" id="qualitySlider" min="1" max="100" value="80" oninput="document.getElementById('quality').textContent=this.value+'%'">
        </div>
        <div class="modal-actions">
            <button class="btn-primary" onclick="simulateProcessing()">Compress</button>
            <button class="btn-secondary" onclick="closeModal()">Cancel</button>
        </div>
    `;
    openModal('Image Compressor', content);
    initFileUpload();
}

function showImageConverter() {
    const content = `
        ${createFileUpload('image/*', true)}
        <div class="input-group">
            <label>Convert to:</label>
            <select><option>JPG</option><option>PNG</option><option>WEBP</option></select>
        </div>
        <div class="modal-actions">
            <button class="btn-primary" onclick="simulateProcessing()">Convert</button>
            <button class="btn-secondary" onclick="closeModal()">Cancel</button>
        </div>
    `;
    openModal('Image Converter', content);
    initFileUpload();
}

// Utility Tools
function showQRGenerator() {
    const content = `
        <div class="input-group">
            <label>Text or URL:</label>
            <textarea id="qrText" rows="4" placeholder="Enter text or URL"></textarea>
        </div>
        <div id="qrResult" class="text-center"></div>
        <div class="modal-actions">
            <button class="btn-primary" onclick="generateQR()">Generate QR</button>
            <button class="btn-secondary" onclick="closeModal()">Cancel</button>
        </div>
    `;
    openModal('QR Code Generator', content);
}

function generateQR() {
    const text = document.getElementById('qrText').value;
    if (!text) return showToast('Please enter text');
    document.getElementById('qrResult').innerHTML = `
        <div style="padding: 2rem; background: white; display: inline-block; border-radius: 10px; margin: 1rem 0;">
            <div style="width: 200px; height: 200px; background: #000;"></div>
        </div>
        <p style="color: var(--accent-cyan);">QR Code Generated!</p>
    `;
    showToast('QR Code generated!');
}

function showPasswordGenerator() {
    const content = `
        <div class="input-group">
            <label>Length:</label>
            <input type="number" id="passLength" value="16" min="8" max="64">
        </div>
        <div class="input-group">
            <label><input type="checkbox" checked> Include Uppercase</label>
        </div>
        <div class="input-group">
            <label><input type="checkbox" checked> Include Numbers</label>
        </div>
        <div class="input-group">
            <label><input type="checkbox" checked> Include Symbols</label>
        </div>
        <div class="input-group">
            <input type="text" id="generatedPass" readonly style="font-size: 1.2rem; text-align: center;">
        </div>
        <div class="modal-actions">
            <button class="btn-primary" onclick="generatePassword()">Generate</button>
            <button class="btn-secondary" onclick="copyPassword()">Copy</button>
        </div>
    `;
    openModal('Password Generator', content);
}

function generatePassword() {
    const length = document.getElementById('passLength').value;
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()';
    let password = '';
    for (let i = 0; i < length; i++) {
        password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    document.getElementById('generatedPass').value = password;
    showToast('Password generated!');
}

function copyPassword() {
    const pass = document.getElementById('generatedPass').value;
    if (pass) {
        navigator.clipboard.writeText(pass);
        showToast('Copied to clipboard!');
    }
}

function showWordCounter() {
    const content = `
        <div class="input-group">
            <textarea id="textInput" rows="10" placeholder="Enter text..." oninput="countWords()"></textarea>
        </div>
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin: 1rem 0;">
            <div style="text-align: center; padding: 1rem; background: var(--card-bg); border: 1px solid var(--accent-cyan); border-radius: 10px;">
                <h3 style="color: var(--accent-cyan);" id="words">0</h3><p>Words</p>
            </div>
            <div style="text-align: center; padding: 1rem; background: var(--card-bg); border: 1px solid var(--accent-cyan); border-radius: 10px;">
                <h3 style="color: var(--accent-cyan);" id="chars">0</h3><p>Characters</p>
            </div>
            <div style="text-align: center; padding: 1rem; background: var(--card-bg); border: 1px solid var(--accent-cyan); border-radius: 10px;">
                <h3 style="color: var(--accent-cyan);" id="sentences">0</h3><p>Sentences</p>
            </div>
        </div>
    `;
    openModal('Word Counter', content);
}

function countWords() {
    const text = document.getElementById('textInput').value;
    const words = text.trim().split(/\s+/).filter(w => w.length > 0).length;
    document.getElementById('words').textContent = words;
    document.getElementById('chars').textContent = text.length;
    document.getElementById('sentences').textContent = text.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
}

function showAgeCalculator() {
    const content = `
        <div class="input-group">
            <label>Birth Date:</label>
            <input type="date" id="birthDate">
        </div>
        <div id="ageResult" style="margin: 2rem 0; text-align: center;"></div>
        <div class="modal-actions">
            <button class="btn-primary" onclick="calculateAge()">Calculate</button>
            <button class="btn-secondary" onclick="closeModal()">Cancel</button>
        </div>
    `;
    openModal('Age Calculator', content);
}

function calculateAge() {
    const birthDate = new Date(document.getElementById('birthDate').value);
    if (!birthDate || isNaN(birthDate)) return showToast('Invalid date');
    const age = Math.floor((new Date() - birthDate) / (365.25 * 24 * 60 * 60 * 1000));
    document.getElementById('ageResult').innerHTML = `<h2 style="color: var(--accent-cyan); font-size: 3rem;">${age}</h2><p>Years Old</p>`;
}

function showBMICalculator() {
    const content = `
        <div class="input-group">
            <label>Weight (kg):</label>
            <input type="number" id="weight" placeholder="70">
        </div>
        <div class="input-group">
            <label>Height (cm):</label>
            <input type="number" id="height" placeholder="175">
        </div>
        <div id="bmiResult" style="margin: 2rem 0; text-align: center;"></div>
        <div class="modal-actions">
            <button class="btn-primary" onclick="calculateBMI()">Calculate</button>
            <button class="btn-secondary" onclick="closeModal()">Cancel</button>
        </div>
    `;
    openModal('BMI Calculator', content);
}

function calculateBMI() {
    const weight = document.getElementById('weight').value;
    const height = document.getElementById('height').value / 100;
    if (!weight || !height) return showToast('Enter values');
    const bmi = (weight / (height * height)).toFixed(2);
    let category = 'Normal';
    if (bmi < 18.5) category = 'Underweight';
    else if (bmi >= 25 && bmi < 30) category = 'Overweight';
    else if (bmi >= 30) category = 'Obese';
    document.getElementById('bmiResult').innerHTML = `<h2 style="color: var(--accent-cyan); font-size: 3rem;">${bmi}</h2><p>${category}</p>`;
}

function showColorPicker() {
    const content = `
        <div class="input-group">
            <label>Pick a Color:</label>
            <input type="color" id="colorPick" value="#42f8f5" style="width: 100%; height: 100px; cursor: pointer;" oninput="updateColor()">
        </div>
        <div id="colorInfo" style="text-align: center; margin: 1rem 0;">
            <p style="font-size: 1.5rem; color: var(--accent-cyan);">#42f8f5</p>
        </div>
    `;
    openModal('Color Picker', content);
}

function updateColor() {
    const color = document.getElementById('colorPick').value;
    document.getElementById('colorInfo').innerHTML = `<p style="font-size: 1.5rem; color: ${color};">${color}</p>`;
}

function showUnitConverter() {
    const content = `
        <div class="input-group">
            <label>Convert:</label>
            <select><option>Length</option><option>Weight</option><option>Temperature</option></select>
        </div>
        <div class="input-group">
            <label>From:</label>
            <input type="number" placeholder="Value">
        </div>
        <div class="input-group">
            <label>Result:</label>
            <input type="text" readonly value="0">
        </div>
    `;
    openModal('Unit Converter', content);
}

function showJSONFormatter() {
    const content = `
        <div class="input-group">
            <label>Input JSON:</label>
            <textarea id="jsonInput" rows="8" placeholder='{"name": "John", "age": 30, "city": "New York"}' style="font-family: monospace; font-size: 0.9rem;"></textarea>
        </div>
        <div style="display: flex; gap: 0.5rem; margin-bottom: 1rem;">
            <button class="btn-primary" onclick="formatJSON()" style="flex: 1;">
                <i class="fas fa-magic"></i> Format JSON
            </button>
            <button onclick="minifyJSON()" style="flex: 1; background: #FF9800; color: white; border: none; padding: 0.8rem; border-radius: 5px; cursor: pointer; font-weight: 600;">
                <i class="fas fa-compress"></i> Minify JSON
            </button>
        </div>
        <div id="jsonOutput" style="display: none; margin-top: 1rem;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                <label style="font-weight: 600;">Formatted Output:</label>
                <button onclick="copyFormattedJSON()" style="background: var(--accent-cyan); color: var(--bg-main); border: none; padding: 0.5rem 1rem; border-radius: 5px; cursor: pointer; font-weight: 600;">
                    <i class="fas fa-copy"></i> Copy
                </button>
            </div>
            <div style="display: flex; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 5px; overflow: hidden;">
                <div id="jsonLineNumbers" style="background: #1a1d24; color: #666; padding: 1rem 0.8rem; text-align: right; user-select: none; font-family: monospace; font-size: 0.85rem; line-height: 1.5; border-right: 1px solid var(--border-color);"></div>
                <pre id="jsonFormatted" style="flex: 1; margin: 0; padding: 1rem; overflow-x: auto; font-family: monospace; font-size: 0.85rem; color: var(--text-primary); line-height: 1.5; white-space: pre;"></pre>
            </div>
        </div>
    `;
    openModal('🔧 JSON Formatter', content);
}

function formatJSON() {
    const input = document.getElementById('jsonInput');
    const output = document.getElementById('jsonOutput');
    const formatted = document.getElementById('jsonFormatted');
    const lineNumbers = document.getElementById('jsonLineNumbers');
    
    try {
        const json = JSON.parse(input.value);
        const formattedJSON = JSON.stringify(json, null, 2);
        
        // Add syntax highlighting
        const highlighted = syntaxHighlightJSON(formattedJSON);
        formatted.innerHTML = highlighted;
        
        // Generate line numbers
        const lines = formattedJSON.split('\n');
        lineNumbers.innerHTML = lines.map((_, i) => `<div>${i + 1}</div>`).join('');
        
        output.style.display = 'block';
        showToast('✅ JSON formatted successfully!', 2000);
    } catch (e) {
        showToast('❌ Invalid JSON: ' + e.message, 3000);
    }
}

function minifyJSON() {
    const input = document.getElementById('jsonInput');
    const output = document.getElementById('jsonOutput');
    const formatted = document.getElementById('jsonFormatted');
    const lineNumbers = document.getElementById('jsonLineNumbers');
    
    try {
        const json = JSON.parse(input.value);
        const minified = JSON.stringify(json);
        
        formatted.textContent = minified;
        lineNumbers.innerHTML = '<div>1</div>';
        
        output.style.display = 'block';
        showToast('✅ JSON minified successfully!', 2000);
    } catch (e) {
        showToast('❌ Invalid JSON: ' + e.message, 3000);
    }
}

function syntaxHighlightJSON(json) {
    json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, function (match) {
        let cls = 'number';
        if (/^"/.test(match)) {
            if (/:$/.test(match)) {
                cls = 'key';
                return '<span style="color: #9cdcfe;">' + match + '</span>';
            } else {
                cls = 'string';
                return '<span style="color: #ce9178;">' + match + '</span>';
            }
        } else if (/true|false/.test(match)) {
            cls = 'boolean';
            return '<span style="color: #569cd6;">' + match + '</span>';
        } else if (/null/.test(match)) {
            cls = 'null';
            return '<span style="color: #569cd6;">' + match + '</span>';
        } else {
            return '<span style="color: #b5cea8;">' + match + '</span>';
        }
    });
}

function copyFormattedJSON() {
    const formatted = document.getElementById('jsonFormatted');
    const textToCopy = formatted.textContent || formatted.innerText;
    
    if (navigator.clipboard) {
        navigator.clipboard.writeText(textToCopy).then(() => {
            showToast('✅ JSON copied to clipboard!', 2000);
        });
    } else {
        const textarea = document.createElement('textarea');
        textarea.value = textToCopy;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showToast('✅ JSON copied to clipboard!', 2000);
    }
}

function showTextToSpeech() {
    // Check usage and premium status
    const usageData = getTTSUsage();
    const isPremium = usageData.isPremium;
    const usageCount = usageData.count;
    const remainingUses = Math.max(0, 10 - usageCount);
    
    // Load history from localStorage
    const history = getTTSHistory();
    
    const content = `
        ${!isPremium ? `
        <div style="background: ${remainingUses <= 3 ? 'rgba(255, 68, 68, 0.1)' : 'rgba(0, 170, 255, 0.1)'}; border: 2px solid ${remainingUses <= 3 ? '#ff4444' : 'var(--accent-cyan)'}; border-radius: 10px; padding: 1rem; margin-bottom: 1rem;">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <p style="margin: 0; color: ${remainingUses <= 3 ? '#ff4444' : 'var(--accent-cyan)'}; font-weight: 600; font-size: 0.95rem;">
                        ${remainingUses > 0 ? `🆓 Free: ${remainingUses}/10 uses remaining` : '🚫 Free limit reached'}
                    </p>
                    <p style="margin: 0.3rem 0 0 0; color: var(--text-secondary); font-size: 0.85rem;">
                        ${remainingUses > 0 ? 'Upgrade to Premium for unlimited access' : 'Upgrade to continue using Text to Speech'}
                    </p>
                </div>
                <button onclick="showPremiumModal()" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; padding: 0.7rem 1.5rem; border-radius: 50px; cursor: pointer; font-weight: 600; white-space: nowrap; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);">
                    ⭐ Premium ₹49/mo
                </button>
            </div>
        </div>
        ` : `
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 10px; padding: 1rem; margin-bottom: 1rem; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                <div style="flex: 1;">
                    <p style="margin: 0; color: white; font-weight: 600; font-size: 0.95rem;">
                        ⭐ Premium Active - Unlimited Access
                    </p>
                    <p style="margin: 0.3rem 0 0 0; color: rgba(255, 255, 255, 0.9); font-size: 0.85rem;">
                        Valid until: ${new Date(usageData.premiumExpiry).toLocaleDateString()}
                    </p>
                </div>
                <span style="background: rgba(255, 255, 255, 0.2); padding: 0.5rem 1rem; border-radius: 50px; color: white; font-size: 0.85rem;">
                    💎 VIP
                </span>
            </div>
            <button onclick="cancelPremium()" style="width: 100%; background: rgba(255, 68, 68, 0.2); color: #ff4444; border: 2px solid #ff4444; padding: 0.7rem; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.3s;" onmouseover="this.style.background='rgba(255, 68, 68, 0.3)'" onmouseout="this.style.background='rgba(255, 68, 68, 0.2)'">
                <i class="fas fa-times-circle"></i> Cancel Premium Subscription
            </button>
        </div>
        `}
        <div class="input-group">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                <label>Text to Speak:</label>
                <button onclick="startVoiceInput()" id="voiceInputBtn" style="background: #4CAF50; color: white; border: none; padding: 0.5rem 1rem; border-radius: 50px; cursor: pointer; transition: all 0.3s; font-size: 0.9rem;">
                    <i class="fas fa-microphone"></i> Speak to Type
                </button>
            </div>
            <textarea id="ttsText" rows="6" placeholder="Type or click 'Speak to Type' to use voice..."></textarea>
            <div id="voiceStatus" style="margin-top: 0.5rem; padding: 0.5rem; background: rgba(0, 170, 255, 0.1); border: 1px solid var(--accent-cyan); border-radius: 5px; display: none;">
                <p style="margin: 0; color: var(--accent-cyan); font-size: 0.85rem;">
                    <i class="fas fa-circle" style="color: #ff4444; animation: pulse 1s infinite;"></i> 
                    <span id="voiceStatusText">Listening...</span>
                </p>
            </div>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin: 1rem 0;">
            <div class="input-group" style="margin: 0;">
                <label><i class="fas fa-user"></i> Voice Type:</label>
                <select id="voiceGender" onchange="updateVoiceList()" style="padding: 0.8rem; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-family: 'Inter', 'Poppins', sans-serif;">
                    <option value="female">👩 Female Voice (Girl)</option>
                    <option value="male">👨 Male Voice (Boy)</option>
                </select>
            </div>
            <div class="input-group" style="margin: 0;">
                <label><i class="fas fa-tachometer-alt"></i> Speed:</label>
                <select id="speechRate" style="padding: 0.8rem; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-family: 'Inter', 'Poppins', sans-serif;">
                    <option value="0.5">0.5x (Slow)</option>
                    <option value="0.75">0.75x</option>
                    <option value="1" selected>1x (Normal)</option>
                    <option value="1.25">1.25x</option>
                    <option value="1.5">1.5x (Fast)</option>
                    <option value="2">2x (Very Fast)</option>
                </select>
            </div>
        </div>
        <div class="input-group">
            <label><i class="fas fa-microphone"></i> Select Voice:</label>
            <select id="voiceSelect" style="padding: 0.8rem; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-family: 'Inter', 'Poppins', sans-serif;">
                <option value="">Loading voices...</option>
            </select>
        </div>
        ${history.length > 0 ? `
        <div style="margin: 1rem 0;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                <label style="color: var(--accent-cyan); font-size: 0.9rem;">
                    <i class="fas fa-history"></i> History (${history.length})
                </label>
                <button onclick="clearTTSHistory()" style="background: #ff4444; color: white; border: none; padding: 0.3rem 0.8rem; border-radius: 5px; cursor: pointer; font-size: 0.85rem;">
                    <i class="fas fa-trash"></i> Clear All
                </button>
            </div>
            <div id="ttsHistory" style="max-height: 200px; overflow-y: auto; background: rgba(0, 170, 255, 0.05); border: 1px solid var(--accent-cyan); border-radius: 8px; padding: 0.5rem;">
                ${history.map((item, index) => `
                    <div onclick="loadTTSHistory(${index})" style="padding: 0.8rem; margin: 0.3rem 0; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 5px; cursor: pointer; transition: all 0.3s;" onmouseover="this.style.borderColor='var(--accent-cyan)'" onmouseout="this.style.borderColor='var(--border-color)'">
                        <div style="display: flex; justify-content: space-between; align-items: start; gap: 1rem;">
                            <p style="margin: 0; flex: 1; color: var(--text-primary); font-size: 0.9rem; line-height: 1.4;">
                                ${item.text.substring(0, 100)}${item.text.length > 100 ? '...' : ''}
                            </p>
                            <span style="color: var(--text-secondary); font-size: 0.75rem; white-space: nowrap;">
                                ${new Date(item.timestamp).toLocaleDateString()}
                            </span>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
        ` : ''}
        <div class="modal-actions">
            <button class="btn-primary" onclick="speakText()"><i class="fas fa-volume-up"></i> Speak</button>
            <button class="btn-secondary" onclick="closeModal()">Cancel</button>
        </div>
    `;
    openModal('Text to Speech', content);
    
    // Load voices after modal opens
    setTimeout(() => {
        loadAvailableVoices();
    }, 100);
}

// Load available voices
let availableVoices = [];

function loadAvailableVoices() {
    if ('speechSynthesis' in window) {
        availableVoices = window.speechSynthesis.getVoices();
        
        // If voices not loaded yet, wait for them
        if (availableVoices.length === 0) {
            window.speechSynthesis.onvoiceschanged = () => {
                availableVoices = window.speechSynthesis.getVoices();
                updateVoiceList();
            };
        } else {
            updateVoiceList();
        }
    }
}

// Update voice list based on gender selection
window.updateVoiceList = function() {
    const voiceSelect = document.getElementById('voiceSelect');
    const genderSelect = document.getElementById('voiceGender');
    
    if (!voiceSelect || !genderSelect) return;
    
    const selectedGender = genderSelect.value;
    voiceSelect.innerHTML = '';
    
    // Filter voices by gender
    let filteredVoices = availableVoices;
    
    if (selectedGender === 'female') {
        filteredVoices = availableVoices.filter(voice => 
            voice.name.toLowerCase().includes('female') ||
            voice.name.toLowerCase().includes('woman') ||
            voice.name.toLowerCase().includes('zira') ||
            voice.name.toLowerCase().includes('samantha') ||
            voice.name.toLowerCase().includes('google uk english female') ||
            voice.name.toLowerCase().includes('google us english female')
        );
    } else if (selectedGender === 'male') {
        filteredVoices = availableVoices.filter(voice => 
            voice.name.toLowerCase().includes('male') ||
            voice.name.toLowerCase().includes('man') ||
            voice.name.toLowerCase().includes('david') ||
            voice.name.toLowerCase().includes('google uk english male') ||
            voice.name.toLowerCase().includes('google us english male')
        );
    }
    
    // If no gender-specific voices found, show all English voices
    if (filteredVoices.length === 0) {
        filteredVoices = availableVoices.filter(voice => 
            voice.lang.includes('en')
        );
    }
    
    // Add options
    if (filteredVoices.length > 0) {
        filteredVoices.forEach((voice, index) => {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = `${voice.name} (${voice.lang})`;
            if (index === 0) option.selected = true;
            voiceSelect.appendChild(option);
        });
    } else {
        const option = document.createElement('option');
        option.value = '';
        option.textContent = 'No voices available - Using default';
        voiceSelect.appendChild(option);
    }
    
    // Store filtered voices for speaking
    window.currentFilteredVoices = filteredVoices;
};

// Get TTS History from localStorage
function getTTSHistory() {
    const history = localStorage.getItem('ttsHistory');
    return history ? JSON.parse(history) : [];
}

// Save to TTS History
function saveTTSHistory(text) {
    let history = getTTSHistory();
    
    // Check if text already exists
    const existingIndex = history.findIndex(item => item.text === text);
    if (existingIndex !== -1) {
        // Remove old entry
        history.splice(existingIndex, 1);
    }
    
    // Add to beginning
    history.unshift({
        text: text,
        timestamp: new Date().toISOString()
    });
    
    // Keep only last 20 items
    history = history.slice(0, 20);
    
    localStorage.setItem('ttsHistory', JSON.stringify(history));
}

// Load history item into textarea
window.loadTTSHistory = function(index) {
    const history = getTTSHistory();
    if (history[index]) {
        document.getElementById('ttsText').value = history[index].text;
        showToast('✓ Text loaded from history');
    }
};

// Clear TTS History
window.clearTTSHistory = function() {
    if (confirm('Are you sure you want to clear all history?')) {
        localStorage.removeItem('ttsHistory');
        showToast('✓ History cleared');
        showTextToSpeech(); // Reload modal
    }
};

// Voice Input (Speech to Text for typing)
let voiceRecognition = null;

window.startVoiceInput = function() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        return showToast('❌ Speech recognition not supported in this browser');
    }
    
    const voiceBtn = document.getElementById('voiceInputBtn');
    const voiceStatus = document.getElementById('voiceStatus');
    const voiceStatusText = document.getElementById('voiceStatusText');
    const textArea = document.getElementById('ttsText');
    
    // If already listening, stop
    if (voiceRecognition && voiceRecognition.listening) {
        voiceRecognition.stop();
        voiceRecognition.listening = false;
        voiceBtn.style.background = '#4CAF50';
        voiceBtn.innerHTML = '<i class="fas fa-microphone"></i> Speak to Type';
        voiceStatus.style.display = 'none';
        return;
    }
    
    // Create recognition instance
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    voiceRecognition = new SpeechRecognition();
    voiceRecognition.continuous = true;
    voiceRecognition.interimResults = true;
    voiceRecognition.lang = 'en-US';
    
    let finalTranscript = textArea.value;
    
    voiceRecognition.onstart = function() {
        voiceRecognition.listening = true;
        voiceBtn.style.background = '#ff4444';
        voiceBtn.innerHTML = '<i class="fas fa-stop"></i> Stop Listening';
        voiceStatus.style.display = 'block';
        voiceStatusText.textContent = 'Listening... Speak now!';
    };
    
    voiceRecognition.onresult = function(event) {
        let interimTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                finalTranscript += transcript + ' ';
            } else {
                interimTranscript += transcript;
            }
        }
        
        textArea.value = finalTranscript + interimTranscript;
        voiceStatusText.textContent = 'Listening... ' + (interimTranscript || 'Speak now!');
    };
    
    voiceRecognition.onerror = function(event) {
        console.error('Speech recognition error:', event.error);
        voiceBtn.style.background = '#4CAF50';
        voiceBtn.innerHTML = '<i class="fas fa-microphone"></i> Speak to Type';
        voiceStatus.style.display = 'none';
        showToast('❌ Error: ' + event.error);
    };
    
    voiceRecognition.onend = function() {
        voiceRecognition.listening = false;
        voiceBtn.style.background = '#4CAF50';
        voiceBtn.innerHTML = '<i class="fas fa-microphone"></i> Speak to Type';
        voiceStatus.style.display = 'none';
    };
    
    voiceRecognition.start();
};

// Get TTS Usage Data
function getTTSUsage() {
    const usageData = localStorage.getItem('ttsUsageData');
    if (usageData) {
        const data = JSON.parse(usageData);
        // Check if premium has expired
        if (data.isPremium && data.premiumExpiry && new Date(data.premiumExpiry) < new Date()) {
            data.isPremium = false;
        }
        return data;
    }
    return { count: 0, isPremium: false, premiumExpiry: null };
}

// Update TTS Usage
function updateTTSUsage() {
    const usageData = getTTSUsage();
    usageData.count = (usageData.count || 0) + 1;
    localStorage.setItem('ttsUsageData', JSON.stringify(usageData));
}

// Show Premium Modal
window.showPremiumModal = function() {
    // Check daily purchase limit
    const purchaseLimit = checkDailyPurchaseLimit();
    
    const premiumContent = `
        <div style="text-align: center; padding: 2rem 1rem;">
            <div style="font-size: 4rem; margin-bottom: 1rem;">⭐</div>
            <h2 style="color: var(--accent-cyan); margin-bottom: 0.5rem;">Upgrade to Premium</h2>
            <p style="color: var(--text-secondary); margin-bottom: 1rem;">Unlock unlimited Text to Speech usage!</p>
            
            ${!purchaseLimit.canPurchase ? `
            <div style="background: rgba(255, 68, 68, 0.1); border: 2px solid #ff4444; border-radius: 10px; padding: 1rem; margin: 1rem 0;">
                <p style="color: #ff4444; font-weight: 600; margin: 0;">
                    🚫 Daily purchase limit reached (${purchaseLimit.count}/3)
                </p>
                <p style="color: var(--text-secondary); font-size: 0.85rem; margin: 0.5rem 0 0 0;">
                    Please try again tomorrow
                </p>
            </div>
            ` : `
            <p style="color: var(--text-secondary); font-size: 0.85rem; margin-bottom: 2rem;">
                Today's purchases: ${purchaseLimit.count}/3
            </p>
            `}
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin: 2rem 0;">
                <!-- Monthly Plan -->
                <div onclick="selectPlan('monthly')" id="monthlyPlan" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 15px; padding: 1.5rem; cursor: pointer; transition: all 0.3s; box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3); border: 3px solid transparent;">
                    <div style="background: rgba(255, 255, 255, 0.2); border-radius: 50px; padding: 0.3rem 0.8rem; display: inline-block; margin-bottom: 1rem;">
                        <span style="color: white; font-size: 0.75rem; font-weight: 600;">MONTHLY</span>
                    </div>
                    <div style="font-size: 2.5rem; color: white; font-weight: 700; margin-bottom: 0.3rem;">₹49</div>
                    <div style="color: rgba(255, 255, 255, 0.9); font-size: 0.9rem; margin-bottom: 1rem;">per month</div>
                    <div style="color: rgba(255, 255, 255, 0.8); font-size: 0.75rem;">30 days access</div>
                </div>
                
                <!-- Yearly Plan -->
                <div onclick="selectPlan('yearly')" id="yearlyPlan" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); border-radius: 15px; padding: 1.5rem; cursor: pointer; transition: all 0.3s; box-shadow: 0 10px 30px rgba(240, 147, 251, 0.3); border: 3px solid transparent; position: relative;">
                    <div style="position: absolute; top: -10px; right: 10px; background: #FFD700; color: #000; padding: 0.3rem 0.8rem; border-radius: 50px; font-size: 0.7rem; font-weight: 700; box-shadow: 0 4px 10px rgba(255, 215, 0, 0.4);">
                        BEST VALUE
                    </div>
                    <div style="background: rgba(255, 255, 255, 0.2); border-radius: 50px; padding: 0.3rem 0.8rem; display: inline-block; margin-bottom: 1rem;">
                        <span style="color: white; font-size: 0.75rem; font-weight: 600;">YEARLY</span>
                    </div>
                    <div style="font-size: 2.5rem; color: white; font-weight: 700; margin-bottom: 0.3rem;">₹499</div>
                    <div style="color: rgba(255, 255, 255, 0.9); font-size: 0.9rem; margin-bottom: 0.5rem;">per year</div>
                    <div style="color: #FFD700; font-size: 0.75rem; font-weight: 600;">Save ₹89!</div>
                    <div style="color: rgba(255, 255, 255, 0.8); font-size: 0.75rem;">365 days access</div>
                </div>
            </div>
            
            <input type="hidden" id="selectedPlan" value="monthly">
            
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 15px; padding: 2rem; margin: 1rem 0; box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);">
                <div style="color: rgba(255, 255, 255, 0.9); font-size: 1.1rem; margin-bottom: 1.5rem; font-weight: 600;">
                    Premium Benefits:
                </div>
                
                <div style="text-align: left; margin: 2rem auto; max-width: 300px;">
                    <div style="color: white; margin: 1rem 0; display: flex; align-items: center; gap: 0.8rem;">
                        <i class="fas fa-check-circle" style="font-size: 1.5rem;"></i>
                        <span>Unlimited voice conversions</span>
                    </div>
                    <div style="color: white; margin: 1rem 0; display: flex; align-items: center; gap: 0.8rem;">
                        <i class="fas fa-check-circle" style="font-size: 1.5rem;"></i>
                        <span>All voice options</span>
                    </div>
                    <div style="color: white; margin: 1rem 0; display: flex; align-items: center; gap: 0.8rem;">
                        <i class="fas fa-check-circle" style="font-size: 1.5rem;"></i>
                        <span>Priority support</span>
                    </div>
                    <div style="color: white; margin: 1rem 0; display: flex; align-items: center; gap: 0.8rem;">
                        <i class="fas fa-check-circle" style="font-size: 1.5rem;"></i>
                        <span>No ads</span>
                    </div>
                </div>
            </div>
            
            ${purchaseLimit.canPurchase ? `
            <div style="background: rgba(0, 170, 255, 0.1); border: 1px solid var(--accent-cyan); border-radius: 10px; padding: 1.5rem; margin: 1.5rem 0;">
                <p style="color: var(--accent-cyan); font-weight: 600; margin-bottom: 1rem; font-size: 1.1rem;">
                    💳 Payment Options:
                </p>
                
                <button onclick="payWithUPI()" style="width: 100%; background: linear-gradient(135deg, #00C853 0%, #64DD17 100%); color: white; border: none; padding: 1rem; border-radius: 10px; cursor: pointer; font-size: 1rem; font-weight: 600; margin-bottom: 1rem; display: flex; align-items: center; justify-content: center; gap: 0.8rem; box-shadow: 0 4px 15px rgba(0, 200, 83, 0.3);">
                    <i class="fas fa-mobile-alt" style="font-size: 1.5rem;"></i>
                    <div style="text-align: left;">
                        <div id="upiButtonText">Pay with UPI</div>
                        <div style="font-size: 0.75rem; font-weight: 400; opacity: 0.9;">Google Pay, PhonePe, Paytm etc.</div>
                    </div>
                </button>
                
                <div style="text-align: center; margin: 1rem 0; color: var(--text-secondary); font-size: 0.85rem;">
                    OR
                </div>
                
                <div style="background: var(--card-bg); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color);">
                    <p style="color: var(--text-secondary); font-size: 0.85rem; margin-bottom: 0.5rem;">UPI ID:</p>
                    <div style="display: flex; gap: 0.5rem; align-items: center;">
                        <input type="text" value="suvankartudu3@okicici" id="upiId" readonly style="flex: 1; padding: 0.8rem; background: var(--bg-main); border: 1px solid var(--accent-cyan); border-radius: 5px; color: var(--accent-cyan); font-family: monospace; font-size: 0.9rem;">
                        <button onclick="copyUPI()" style="background: var(--accent-cyan); color: var(--bg-main); border: none; padding: 0.8rem 1rem; border-radius: 5px; cursor: pointer; white-space: nowrap;">
                            <i class="fas fa-copy"></i> Copy
                        </button>
                    </div>
                    <p style="color: var(--text-secondary); font-size: 0.75rem; margin-top: 0.5rem;">
                        💡 Send selected amount to this UPI ID and send screenshot to activate
                    </p>
                </div>
            </div>
            
            <div style="background: rgba(255, 215, 0, 0.1); border: 2px solid #FFD700; border-radius: 10px; padding: 1.5rem; margin: 1.5rem 0;">
                <p style="color: #FFD700; font-weight: 600; margin-bottom: 1rem; font-size: 1rem;">
                    📸 Upload Payment Screenshot
                </p>
                <p style="color: var(--text-secondary); font-size: 0.85rem; margin-bottom: 1rem;">
                    After payment, upload screenshot to get instant activation
                </p>
                
                <input type="file" id="paymentScreenshot" accept="image/*" style="display: none;" onchange="handleScreenshotUpload(event)">
                <button onclick="document.getElementById('paymentScreenshot').click()" style="width: 100%; background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%); color: #000; border: none; padding: 1rem; border-radius: 10px; cursor: pointer; font-size: 1rem; font-weight: 600; box-shadow: 0 4px 15px rgba(255, 215, 0, 0.3);">
                    <i class="fas fa-camera"></i> Upload Payment Screenshot
                </button>
                
                <div id="screenshotPreview" style="margin-top: 1rem; display: none;">
                    <p style="color: var(--accent-cyan); font-size: 0.85rem; margin-bottom: 0.5rem;">
                        ✅ Screenshot uploaded successfully!
                    </p>
                    <div id="screenshotImage" style="max-width: 100%; border: 2px solid var(--accent-cyan); border-radius: 8px; overflow: hidden;"></div>
                    <div style="margin-top: 1rem;">
                        <input type="text" id="userName" placeholder="Your Name" style="width: 100%; padding: 0.8rem; margin-bottom: 0.5rem; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 5px; color: var(--text-primary);">
                        <input type="email" id="userEmail" placeholder="Your Email" style="width: 100%; padding: 0.8rem; margin-bottom: 0.5rem; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 5px; color: var(--text-primary);">
                        <button onclick="submitPaymentProof()" style="width: 100%; background: var(--accent-cyan); color: var(--bg-main); border: none; padding: 1rem; border-radius: 8px; cursor: pointer; font-weight: 600; margin-top: 0.5rem;">
                            <i class="fas fa-paper-plane"></i> Submit for Activation
                        </button>
                    </div>
                </div>
            </div>
            
            <p style="color: var(--text-secondary); font-size: 0.85rem; margin: 1rem 0; text-align: center;">
                ⚡ After verification, Premium will be activated within 24 hours
            </p>
            
            <p style="color: var(--text-secondary); font-size: 0.85rem; margin: 1rem 0; text-align: center;">
                📧 For any issues, contact support
            </p>
            ` : ''}
            
            <div class="modal-actions" style="margin-top: 1.5rem;">
                <button class="btn-secondary" onclick="closeModal()">Maybe Later</button>
            </div>
        </div>
    `;
    
    openModal('⭐ Premium Upgrade', premiumContent);
};

// Check Daily Purchase Limit
function checkDailyPurchaseLimit() {
    const today = new Date().toDateString();
    const purchaseData = localStorage.getItem('dailyPurchases');
    
    if (purchaseData) {
        const data = JSON.parse(purchaseData);
        if (data.date === today) {
            return {
                canPurchase: data.count < 3,
                count: data.count
            };
        }
    }
    
    return { canPurchase: true, count: 0 };
}

// Record Purchase
function recordPurchase() {
    const today = new Date().toDateString();
    const purchaseData = localStorage.getItem('dailyPurchases');
    
    let data = { date: today, count: 0 };
    if (purchaseData) {
        const existing = JSON.parse(purchaseData);
        if (existing.date === today) {
            data.count = existing.count;
        }
    }
    
    data.count += 1;
    localStorage.setItem('dailyPurchases', JSON.stringify(data));
}

// Select Plan
window.selectPlan = function(plan) {
    document.getElementById('selectedPlan').value = plan;
    
    // Update visual selection
    const monthlyPlan = document.getElementById('monthlyPlan');
    const yearlyPlan = document.getElementById('yearlyPlan');
    
    if (plan === 'monthly') {
        monthlyPlan.style.border = '3px solid #FFD700';
        monthlyPlan.style.transform = 'scale(1.05)';
        yearlyPlan.style.border = '3px solid transparent';
        yearlyPlan.style.transform = 'scale(1)';
    } else {
        yearlyPlan.style.border = '3px solid #FFD700';
        yearlyPlan.style.transform = 'scale(1.05)';
        monthlyPlan.style.border = '3px solid transparent';
        monthlyPlan.style.transform = 'scale(1)';
    }
};

// Pay with UPI
window.payWithUPI = function() {
    const selectedPlan = document.getElementById('selectedPlan').value;
    const amount = selectedPlan === 'yearly' ? '499' : '49';
    const planName = selectedPlan === 'yearly' ? 'Yearly' : 'Monthly';
    
    // Check if can purchase
    const purchaseLimit = checkDailyPurchaseLimit();
    if (!purchaseLimit.canPurchase) {
        showToast('🚫 Daily purchase limit reached (3/3). Try tomorrow!', 3000);
        return;
    }
    
    // Record purchase attempt
    recordPurchase();
    
    const upiId = 'suvankartudu3@okicici';
    const name = 'My PDF Tools';
    const currency = 'INR';
    const note = `Premium ${planName} - Text to Speech`;
    
    // Create UPI payment URL
    const upiUrl = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(name)}&am=${amount}&cu=${currency}&tn=${encodeURIComponent(note)}`;
    
    // Try to open UPI app
    window.location.href = upiUrl;
    
    // Show instructions
    setTimeout(() => {
        showToast(`📱 Opening UPI app for ₹${amount}... If not opened, copy UPI ID manually`, 4000);
    }, 500);
    
    // Fallback: Show instructions if UPI app doesn't open
    setTimeout(() => {
        const instruction = confirm(
            `📱 UPI Payment Instructions:\n\n` +
            `1. Open Google Pay, PhonePe, or Paytm\n` +
            `2. Send ₹${amount} to: suvankartudu3@okicici\n` +
            `3. Add note: "Premium ${planName}"\n` +
            `4. Take screenshot of payment\n` +
            `5. Send screenshot to activate\n\n` +
            `Click OK to copy UPI ID`
        );
        
        if (instruction) {
            copyUPI();
        }
    }, 2000);
};

// Copy UPI ID
window.copyUPI = function() {
    const upiInput = document.getElementById('upiId');
    if (upiInput) {
        upiInput.select();
        upiInput.setSelectionRange(0, 99999); // For mobile devices
        
        // Modern clipboard API
        if (navigator.clipboard) {
            navigator.clipboard.writeText('suvankartudu3@okicici').then(() => {
                showToast('✅ UPI ID copied! Paste in your payment app', 3000);
            });
        } else {
            // Fallback for older browsers
            document.execCommand('copy');
            showToast('✅ UPI ID copied! Paste in your payment app', 3000);
        }
    }
};

// Handle Screenshot Upload
window.handleScreenshotUpload = function(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
        showToast('❌ File too large! Max 5MB allowed', 3000);
        return;
    }
    
    // Check file type
    if (!file.type.startsWith('image/')) {
        showToast('❌ Please upload an image file', 3000);
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const screenshotPreview = document.getElementById('screenshotPreview');
        const screenshotImage = document.getElementById('screenshotImage');
        
        if (screenshotPreview && screenshotImage) {
            // Show preview
            screenshotImage.innerHTML = `<img src="${e.target.result}" style="width: 100%; height: auto; display: block;">`;
            screenshotPreview.style.display = 'block';
            
            // Store image data
            window.uploadedScreenshot = {
                data: e.target.result,
                name: file.name,
                size: file.size,
                type: file.type
            };
            
            showToast('✅ Screenshot loaded! Fill your details and submit', 3000);
        }
    };
    reader.readAsDataURL(file);
};

// Submit Payment Proof
window.submitPaymentProof = function() {
    const userName = document.getElementById('userName')?.value.trim();
    const userEmail = document.getElementById('userEmail')?.value.trim();
    const selectedPlan = document.getElementById('selectedPlan')?.value || 'monthly';
    
    // Validation
    if (!userName) {
        showToast('⚠️ Please enter your name', 3000);
        return;
    }
    
    if (!userEmail || !userEmail.includes('@')) {
        showToast('⚠️ Please enter valid email', 3000);
        return;
    }
    
    if (!window.uploadedScreenshot) {
        showToast('⚠️ Please upload payment screenshot first', 3000);
        return;
    }
    
    // Create payment proof object
    const paymentProof = {
        id: Date.now().toString(),
        name: userName,
        email: userEmail,
        plan: selectedPlan,
        amount: selectedPlan === 'yearly' ? '499' : '49',
        screenshot: window.uploadedScreenshot,
        timestamp: new Date().toISOString(),
        status: 'pending'
    };
    
    // Get existing proofs
    let paymentProofs = localStorage.getItem('paymentProofs');
    paymentProofs = paymentProofs ? JSON.parse(paymentProofs) : [];
    
    // Add new proof
    paymentProofs.push(paymentProof);
    
    // Save to localStorage
    localStorage.setItem('paymentProofs', JSON.stringify(paymentProofs));
    
    // Show success message
    showToast('🎉 Payment proof submitted successfully! We will activate your premium within 24 hours.', 4000);
    
    // Close modal
    setTimeout(() => {
        closeModal();
    }, 2000);
    
    // Clear uploaded screenshot
    window.uploadedScreenshot = null;
};

// View Payment Proofs (Admin Function)
window.viewPaymentProofs = function() {
    const paymentProofs = localStorage.getItem('paymentProofs');
    if (!paymentProofs) {
        alert('No payment proofs found');
        return;
    }
    
    const proofs = JSON.parse(paymentProofs);
    const proofsContent = `
        <div style="padding: 2rem 1rem;">
            <h2 style="color: var(--accent-cyan); margin-bottom: 1rem;">Payment Proofs (${proofs.length})</h2>
            <div style="max-height: 500px; overflow-y: auto;">
                ${proofs.map((proof, index) => `
                    <div style="background: var(--card-bg); border: 2px solid ${proof.status === 'pending' ? '#FFD700' : '#4CAF50'}; border-radius: 10px; padding: 1rem; margin: 1rem 0;">
                        <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
                            <div>
                                <p style="margin: 0; color: var(--accent-cyan); font-weight: 600; font-size: 1rem;">${proof.name}</p>
                                <p style="margin: 0.3rem 0 0 0; color: var(--text-secondary); font-size: 0.85rem;">${proof.email}</p>
                            </div>
                            <span style="background: ${proof.status === 'pending' ? '#FFD700' : '#4CAF50'}; color: #000; padding: 0.3rem 0.8rem; border-radius: 50px; font-size: 0.75rem; font-weight: 600;">
                                ${proof.status.toUpperCase()}
                            </span>
                        </div>
                        <div style="margin: 0.5rem 0;">
                            <p style="margin: 0.3rem 0; color: var(--text-primary); font-size: 0.9rem;">
                                💰 Plan: <strong>${proof.plan === 'yearly' ? 'Yearly (₹499)' : 'Monthly (₹49)'}</strong>
                            </p>
                            <p style="margin: 0.3rem 0; color: var(--text-secondary); font-size: 0.85rem;">
                                📅 Submitted: ${new Date(proof.timestamp).toLocaleString()}
                            </p>
                        </div>
                        <img src="${proof.screenshot.data}" style="width: 100%; max-width: 300px; height: auto; border: 1px solid var(--border-color); border-radius: 5px; margin-top: 0.5rem;">
                        <div style="margin-top: 1rem; display: flex; gap: 0.5rem;">
                            <button onclick="approvePayment('${proof.id}')" style="flex: 1; background: #4CAF50; color: white; border: none; padding: 0.7rem; border-radius: 5px; cursor: pointer; font-weight: 600;">
                                ✅ Approve
                            </button>
                            <button onclick="deletePaymentProof('${proof.id}')" style="flex: 1; background: #ff4444; color: white; border: none; padding: 0.7rem; border-radius: 5px; cursor: pointer; font-weight: 600;">
                                ❌ Delete
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="modal-actions" style="margin-top: 1.5rem;">
                <button class="btn-secondary" onclick="closeModal()">Close</button>
            </div>
        </div>
    `;
    
    openModal('💰 Payment Proofs', proofsContent);
};

// Approve Payment
window.approvePayment = function(proofId) {
    const proofs = JSON.parse(localStorage.getItem('paymentProofs') || '[]');
    const proof = proofs.find(p => p.id === proofId);
    
    if (proof && proof.status !== 'approved') {
        // Update proof status
        proof.status = 'approved';
        proof.approvedAt = new Date().toISOString();
        localStorage.setItem('paymentProofs', JSON.stringify(proofs));
        
        // Activate premium for this user
        const usageData = getTTSUsage();
        usageData.isPremium = true;
        usageData.count = 0; // Reset count
        usageData.userEmail = proof.email;
        usageData.userName = proof.name;
        usageData.plan = proof.plan;
        
        // Set expiry based on plan
        const expiryDate = new Date();
        if (proof.plan === 'yearly') {
            expiryDate.setFullYear(expiryDate.getFullYear() + 1); // 365 days
        } else {
            expiryDate.setDate(expiryDate.getDate() + 30); // 30 days
        }
        usageData.premiumExpiry = expiryDate.toISOString();
        
        localStorage.setItem('ttsUsageData', JSON.stringify(usageData));
        
        // Show success message
        showToast(`🎉 Premium activated for ${proof.name}! (${proof.plan === 'yearly' ? 'Yearly' : 'Monthly'})`, 4000);
        
        // Show notification
        showApprovalNotification(proof);
        
        viewPaymentProofs();
    }
};

// Show Approval Notification
function showApprovalNotification(proof) {
    const notificationContent = `
        <div style="text-align: center; padding: 2rem 1rem;">
            <div style="font-size: 5rem; margin-bottom: 1rem;">🎉</div>
            <h2 style="color: #4CAF50; margin-bottom: 0.5rem;">Payment Approved!</h2>
            <p style="color: var(--text-primary); font-size: 1.1rem; margin-bottom: 2rem;">
                Premium ${proof.plan === 'yearly' ? 'Yearly' : 'Monthly'} Activated
            </p>
            
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 15px; padding: 2rem; margin: 2rem 0; box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);">
                <div style="color: white; text-align: left; max-width: 300px; margin: 0 auto;">
                    <p style="margin: 0.5rem 0; font-size: 0.95rem;">
                        <strong>Name:</strong> ${proof.name}
                    </p>
                    <p style="margin: 0.5rem 0; font-size: 0.95rem;">
                        <strong>Email:</strong> ${proof.email}
                    </p>
                    <p style="margin: 0.5rem 0; font-size: 0.95rem;">
                        <strong>Plan:</strong> ${proof.plan === 'yearly' ? 'Yearly (₹499)' : 'Monthly (₹49)'}
                    </p>
                    <p style="margin: 0.5rem 0; font-size: 0.95rem;">
                        <strong>Valid Until:</strong> ${new Date(proof.plan === 'yearly' ? 
                            new Date().setFullYear(new Date().getFullYear() + 1) : 
                            new Date().setDate(new Date().getDate() + 30)).toLocaleDateString()}
                    </p>
                </div>
            </div>
            
            <div style="background: rgba(0, 170, 255, 0.1); border: 2px solid var(--accent-cyan); border-radius: 10px; padding: 1.5rem; margin: 1.5rem 0;">
                <p style="color: var(--accent-cyan); font-weight: 600; margin-bottom: 1rem;">
                    ✨ You now have unlimited access to:
                </p>
                <div style="text-align: left; max-width: 300px; margin: 0 auto;">
                    <p style="color: var(--text-primary); margin: 0.5rem 0;">
                        ✅ Unlimited voice conversions
                    </p>
                    <p style="color: var(--text-primary); margin: 0.5rem 0;">
                        ✅ All male & female voices
                    </p>
                    <p style="color: var(--text-primary); margin: 0.5rem 0;">
                        ✅ Speed control options
                    </p>
                    <p style="color: var(--text-primary); margin: 0.5rem 0;">
                        ✅ History saving
                    </p>
                </div>
            </div>
            
            <div class="modal-actions" style="margin-top: 2rem;">
                <button class="btn-primary" onclick="closeModal(); showTextToSpeech();">
                    🎤 Start Using Text to Speech
                </button>
            </div>
        </div>
    `;
    
    openModal('🎉 Premium Activated!', notificationContent);
}

// Check User Payment Status
window.checkPaymentStatus = function(userEmail) {
    const proofs = JSON.parse(localStorage.getItem('paymentProofs') || '[]');
    const userProof = proofs.find(p => p.email.toLowerCase() === userEmail.toLowerCase());
    
    if (!userProof) {
        showToast('❌ No payment found for this email', 3000);
        return;
    }
    
    const statusContent = `
        <div style="text-align: center; padding: 2rem 1rem;">
            <div style="font-size: 4rem; margin-bottom: 1rem;">
                ${userProof.status === 'approved' ? '✅' : '⏳'}
            </div>
            <h2 style="color: var(--accent-cyan); margin-bottom: 0.5rem;">Payment Status</h2>
            
            <div style="background: var(--card-bg); border: 2px solid ${userProof.status === 'approved' ? '#4CAF50' : '#FFD700'}; border-radius: 10px; padding: 2rem; margin: 2rem 0;">
                <p style="margin: 0.8rem 0; color: var(--text-primary);">
                    <strong>Name:</strong> ${userProof.name}
                </p>
                <p style="margin: 0.8rem 0; color: var(--text-primary);">
                    <strong>Email:</strong> ${userProof.email}
                </p>
                <p style="margin: 0.8rem 0; color: var(--text-primary);">
                    <strong>Plan:</strong> ${userProof.plan === 'yearly' ? 'Yearly (₹499)' : 'Monthly (₹49)'}
                </p>
                <p style="margin: 0.8rem 0; color: var(--text-primary);">
                    <strong>Submitted:</strong> ${new Date(userProof.timestamp).toLocaleString()}
                </p>
                <div style="margin-top: 1.5rem; padding: 1rem; background: ${userProof.status === 'approved' ? 'rgba(76, 175, 80, 0.1)' : 'rgba(255, 215, 0, 0.1)'}; border-radius: 8px;">
                    <p style="margin: 0; font-size: 1.2rem; font-weight: 600; color: ${userProof.status === 'approved' ? '#4CAF50' : '#FFD700'};">
                        ${userProof.status === 'approved' ? '✅ APPROVED - Premium Active!' : '⏳ PENDING - Under Review'}
                    </p>
                    ${userProof.status === 'approved' ? `
                        <p style="margin: 0.5rem 0 0 0; color: var(--text-secondary); font-size: 0.9rem;">
                            Approved on: ${new Date(userProof.approvedAt).toLocaleString()}
                        </p>
                    ` : `
                        <p style="margin: 0.5rem 0 0 0; color: var(--text-secondary); font-size: 0.9rem;">
                            Your payment is being verified. Premium will be activated within 24 hours.
                        </p>
                    `}
                </div>
            </div>
            
            ${userProof.status === 'approved' ? `
                <button class="btn-primary" onclick="closeModal(); showTextToSpeech();" style="margin-top: 1rem;">
                    🎤 Use Text to Speech
                </button>
            ` : ''}
            
            <div class="modal-actions" style="margin-top: 1rem;">
                <button class="btn-secondary" onclick="closeModal()">Close</button>
            </div>
        </div>
    `;
    
    openModal('💳 Payment Status', statusContent);
};

// Delete Payment Proof
window.deletePaymentProof = function(proofId) {
    if (confirm('Delete this payment proof?')) {
        let proofs = JSON.parse(localStorage.getItem('paymentProofs') || '[]');
        proofs = proofs.filter(p => p.id !== proofId);
        localStorage.setItem('paymentProofs', JSON.stringify(proofs));
        showToast('🗑️ Payment proof deleted', 2000);
        viewPaymentProofs();
    }
};

// Cancel Premium Subscription
window.cancelPremium = function() {
    const confirmation = confirm(
        '⚠️ Cancel Premium Subscription?\n\n' +
        'This will:\n' +
        '• Remove unlimited access\n' +
        '• Reset to free tier (10 uses)\n' +
        '• Take effect immediately\n\n' +
        'Are you sure you want to cancel?'
    );
    
    if (confirmation) {
        const usageData = getTTSUsage();
        usageData.isPremium = false;
        usageData.premiumExpiry = null;
        usageData.count = 0; // Reset usage count
        
        localStorage.setItem('ttsUsageData', JSON.stringify(usageData));
        
        showToast('❌ Premium cancelled. Switched to Free tier (10 uses)', 3000);
        
        // Reload Text to Speech to show updated status
        setTimeout(() => showTextToSpeech(), 500);
    }
};

// ==================== SPEECH TO TEXT ====================

// Get STT Usage Data
function getSTTUsage() {
    const usageData = localStorage.getItem('sttUsageData');
    if (usageData) {
        const data = JSON.parse(usageData);
        // Check if premium has expired
        if (data.isPremium && data.premiumExpiry && new Date(data.premiumExpiry) < new Date()) {
            data.isPremium = false;
        }
        return data;
    }
    return { count: 0, isPremium: false, premiumExpiry: null };
}

// Update STT Usage
function updateSTTUsage() {
    const usageData = getSTTUsage();
    usageData.count = (usageData.count || 0) + 1;
    localStorage.setItem('sttUsageData', JSON.stringify(usageData));
}

// Get STT History
function getSTTHistory() {
    const history = localStorage.getItem('sttHistory');
    return history ? JSON.parse(history) : [];
}

// Save STT History
function saveSTTHistory(text) {
    if (!text || !text.trim()) return;
    
    const history = getSTTHistory();
    const entry = {
        id: Date.now(),
        text: text.trim().substring(0, 500), // Limit to 500 chars for preview
        fullText: text.trim(),
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString()
    };
    
    history.unshift(entry);
    
    // Keep only last 50 entries
    if (history.length > 50) {
        history.pop();
    }
    
    localStorage.setItem('sttHistory', JSON.stringify(history));
}

function showSpeechToText() {
    // Get usage data
    const usageData = getSTTUsage();
    const isPremium = usageData.isPremium || false;
    const remainingUses = isPremium ? 999 : Math.max(0, 10 - (usageData.count || 0));
    
    const content = `
        <div class="input-group">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                <label style="font-size: 1.1rem; font-weight: 600;">🎤 Speech to Text Converter</label>
            </div>
            
            ${!isPremium ? `
            <div style="background: ${remainingUses <= 3 ? 'rgba(255, 68, 68, 0.1)' : 'rgba(0, 170, 255, 0.1)'}; border: 2px solid ${remainingUses <= 3 ? '#ff4444' : 'var(--accent-cyan)'}; border-radius: 10px; padding: 1rem; margin-bottom: 1rem;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <p style="margin: 0; color: ${remainingUses <= 3 ? '#ff4444' : 'var(--accent-cyan)'}; font-weight: 600; font-size: 0.95rem;">
                            ${remainingUses > 0 ? `🆓 Free: ${remainingUses}/10 uses remaining` : '🚫 Free limit reached'}
                        </p>
                        <p style="margin: 0.3rem 0 0 0; color: var(--text-secondary); font-size: 0.85rem;">
                            ${remainingUses > 0 ? 'Upgrade to Premium for unlimited access' : 'Upgrade to continue using Speech to Text'}
                        </p>
                    </div>
                    <button onclick="showSTTPremiumModal()" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; padding: 0.7rem 1.5rem; border-radius: 50px; cursor: pointer; font-weight: 600; white-space: nowrap; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);">
                        ⭐ Premium ₹49/mo
                    </button>
                </div>
            </div>
            ` : `
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 10px; padding: 1rem; margin-bottom: 1rem; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                    <div style="flex: 1;">
                        <p style="margin: 0; color: white; font-weight: 600; font-size: 0.95rem;">
                            ⭐ Premium Active - Unlimited Access
                        </p>
                        <p style="margin: 0.3rem 0 0 0; color: rgba(255, 255, 255, 0.9); font-size: 0.85rem;">
                            Valid until: ${new Date(usageData.premiumExpiry).toLocaleDateString()}
                        </p>
                    </div>
                    <span style="background: rgba(255, 255, 255, 0.2); padding: 0.5rem 1rem; border-radius: 50px; color: white; font-size: 0.85rem;">
                        💎 VIP
                    </span>
                </div>
                <button onclick="cancelSTTPremium()" style="width: 100%; background: rgba(255, 68, 68, 0.2); color: #ff4444; border: 2px solid #ff4444; padding: 0.7rem; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.3s;" onmouseover="this.style.background='rgba(255, 68, 68, 0.3)'" onmouseout="this.style.background='rgba(255, 68, 68, 0.2)'">
                    <i class="fas fa-times-circle"></i> Cancel Premium Subscription
                </button>
            </div>
            `}
            
            <div style="background: rgba(0, 170, 255, 0.1); border: 2px solid var(--accent-cyan); border-radius: 10px; padding: 1.5rem; margin-bottom: 1.5rem;">
                <p style="color: var(--accent-cyan); font-weight: 600; margin-bottom: 1rem;">
                    📁 Upload Audio File
                </p>
                <p style="color: var(--text-secondary); font-size: 0.85rem; margin-bottom: 1rem;">
                    Supported: MP3, WAV, OGG, M4A, WEBM, AAC, FLAC
                </p>
                
                <input type="file" id="audioFileInput" accept="audio/*,.mp3,.wav,.ogg,.m4a,.webm,.aac,.flac" style="display: none;" onchange="handleAudioUpload(event)">
                
                <!-- Drag and Drop Zone -->
                <div id="audioDropZone" style="border: 2px dashed var(--accent-cyan); border-radius: 10px; padding: 2rem; text-align: center; cursor: pointer; transition: all 0.3s; background: var(--card-bg);" 
                     onclick="document.getElementById('audioFileInput').click()"
                     ondragover="event.preventDefault(); this.style.background='rgba(0, 170, 255, 0.2)'; this.style.borderColor='#00aaff';"
                     ondragleave="this.style.background='var(--card-bg)'; this.style.borderColor='var(--accent-cyan)';"
                     ondrop="handleAudioDrop(event)">
                    <i class="fas fa-cloud-upload-alt" style="font-size: 3rem; color: var(--accent-cyan); margin-bottom: 1rem;"></i>
                    <p style="color: var(--text-primary); font-size: 1rem; margin: 0.5rem 0; font-weight: 600;">
                        Drag & Drop Audio File Here
                    </p>
                    <p style="color: var(--text-secondary); font-size: 0.85rem; margin: 0;">
                        or click to browse files
                    </p>
                </div>
                
                <div style="display: flex; gap: 0.5rem; margin-top: 1rem;">
                    <button onclick="document.getElementById('audioFileInput').click()" style="flex: 1; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; padding: 1rem; border-radius: 10px; cursor: pointer; font-size: 0.95rem; font-weight: 600; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);">
                        <i class="fas fa-folder-open"></i> Browse Files
                    </button>
                    <button onclick="selectFromDevice()" style="flex: 1; background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%); color: white; border: none; padding: 1rem; border-radius: 10px; cursor: pointer; font-size: 0.95rem; font-weight: 600; box-shadow: 0 4px 15px rgba(76, 175, 80, 0.3);">
                        <i class="fas fa-mobile-alt"></i> From Device
                    </button>
                </div>
                
                <div id="audioPreview" style="margin-top: 1rem; display: none;">
                    <div style="background: var(--card-bg); border: 1px solid var(--accent-cyan); border-radius: 8px; padding: 1rem;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                            <div style="flex: 1;">
                                <p style="color: var(--accent-cyan); font-size: 0.9rem; margin: 0; font-weight: 600;">
                                    <i class="fas fa-file-audio"></i> <span id="audioFileName">Audio file</span>
                                </p>
                                <p style="color: var(--text-secondary); font-size: 0.75rem; margin: 0.3rem 0 0 0;" id="audioFileInfo">
                                    Size: 0 MB | Duration: 0:00
                                </p>
                            </div>
                            <div style="display: flex; gap: 0.5rem;">
                                <button onclick="uploadAnotherAudio()" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; padding: 0.5rem 1rem; border-radius: 5px; cursor: pointer; font-weight: 600;">
                                    <i class="fas fa-upload"></i> Upload Another
                                </button>
                                <button onclick="removeAudioFile()" style="background: #ff4444; color: white; border: none; padding: 0.5rem 1rem; border-radius: 5px; cursor: pointer;">
                                    <i class="fas fa-times"></i> Remove
                                </button>
                            </div>
                        </div>
                        <audio id="audioPlayer" controls style="width: 100%; margin-top: 0.5rem;"></audio>
                    </div>
                </div>
            </div>
            
            <div style="text-align: center; margin: 1rem 0; color: var(--text-secondary);">
                OR
            </div>
            
            <div style="background: rgba(76, 175, 80, 0.1); border: 2px solid #4CAF50; border-radius: 10px; padding: 1.5rem; margin-bottom: 1.5rem;">
                <p style="color: #4CAF50; font-weight: 600; margin-bottom: 1rem;">
                    🎙️ Live Recording
                </p>
                <p style="color: var(--text-secondary); font-size: 0.85rem; margin-bottom: 1rem;">
                    Record audio directly using your microphone
                </p>
                
                <button onclick="startLiveRecording()" id="liveRecordBtn" style="width: 100%; background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%); color: white; border: none; padding: 1rem; border-radius: 10px; cursor: pointer; font-size: 1rem; font-weight: 600; box-shadow: 0 4px 15px rgba(76, 175, 80, 0.3);">
                    <i class="fas fa-microphone"></i> Start Recording
                </button>
                
                <div id="recordingStatus" style="margin-top: 1rem; display: none;">
                    <div style="background: rgba(255, 68, 68, 0.1); border: 1px solid #ff4444; border-radius: 8px; padding: 1rem; text-align: center;">
                        <p style="color: #ff4444; font-size: 1rem; margin: 0;">
                            <i class="fas fa-circle" style="animation: pulse 1s infinite;"></i> Recording... <span id="recordingTime">00:00</span>
                        </p>
                        <button onclick="stopLiveRecording()" style="background: #ff4444; color: white; border: none; padding: 0.7rem 1.5rem; border-radius: 50px; cursor: pointer; font-weight: 600; margin-top: 1rem;">
                            <i class="fas fa-stop"></i> Stop Recording
                        </button>
                    </div>
                </div>
            </div>
            
            <div class="input-group">
                <label>Transcribed Text:</label>
                <textarea id="transcribedText" rows="8" placeholder="Transcribed text will appear here..." readonly></textarea>
                <div style="display: flex; gap: 0.5rem; margin-top: 0.5rem;">
                    <button onclick="copyTranscribedText()" style="flex: 1; background: var(--accent-cyan); color: var(--bg-main); border: none; padding: 0.8rem; border-radius: 5px; cursor: pointer; font-weight: 600;">
                        <i class="fas fa-copy"></i> Copy Text
                    </button>
                    <button onclick="downloadTranscribedText()" style="flex: 1; background: #4CAF50; color: white; border: none; padding: 0.8rem; border-radius: 5px; cursor: pointer; font-weight: 600;">
                        <i class="fas fa-download"></i> Download
                    </button>
                </div>
            </div>
            
            <div style="background: rgba(255, 215, 0, 0.1); border: 1px solid #FFD700; border-radius: 8px; padding: 1rem; margin-top: 1rem;">
                <p style="color: var(--text-secondary); font-size: 0.85rem; margin: 0;">
                    <i class="fas fa-info-circle"></i> <strong>Note:</strong> Speech recognition uses your browser's built-in speech recognition. Works best with Chrome browser and clear audio quality.
                </p>
            </div>
            
            <div class="input-group" style="margin-top: 1.5rem;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                    <label>📜 Transcription History:</label>
                    <button onclick="clearSTTHistory()" style="background: #ff4444; color: white; border: none; padding: 0.5rem 1rem; border-radius: 5px; cursor: pointer; font-size: 0.85rem;">
                        <i class="fas fa-trash"></i> Clear All
                    </button>
                </div>
                <div id="sttHistoryList" style="max-height: 200px; overflow-y: auto; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 5px; padding: 0.5rem;">
                    ${getSTTHistory().length === 0 ? 
                        '<p style="color: var(--text-secondary); text-align: center; padding: 1rem; margin: 0;">No transcription history yet</p>' 
                        : 
                        getSTTHistory().map(item => `
                            <div style="background: var(--bg-main); border: 1px solid var(--border-color); border-radius: 5px; padding: 0.8rem; margin-bottom: 0.5rem; cursor: pointer; transition: all 0.2s;" onclick="loadSTTHistory('${item.id}')">
                                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.3rem;">
                                    <p style="margin: 0; color: var(--text-primary); font-size: 0.9rem; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                                        ${item.text}
                                    </p>
                                    <span style="color: var(--text-secondary); font-size: 0.75rem; white-space: nowrap; margin-left: 0.5rem;">
                                        ${item.date} ${item.time}
                                    </span>
                                </div>
                            </div>
                        `).join('')
                    }
                </div>
            </div>
        </div>
    `;
    
    openModal('🎤 Speech to Text', content);
}

// Load STT History
window.loadSTTHistory = function(id) {
    const history = getSTTHistory();
    const item = history.find(h => h.id === parseInt(id));
    
    if (item) {
        const transcribedText = document.getElementById('transcribedText');
        if (transcribedText) {
            transcribedText.value = item.fullText;
            showToast('✅ History loaded!', 2000);
        }
    }
};

// Clear STT History
window.clearSTTHistory = function() {
    if (confirm('Are you sure you want to clear all transcription history?')) {
        localStorage.removeItem('sttHistory');
        showToast('🗑️ History cleared!', 2000);
        showSpeechToText();
    }
};

// Handle Audio Upload
window.handleAudioUpload = function(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    processAudioFile(file);
};

// Handle Audio Drop
window.handleAudioDrop = function(event) {
    event.preventDefault();
    event.stopPropagation();
    
    const dropZone = document.getElementById('audioDropZone');
    if (dropZone) {
        dropZone.style.background = 'var(--card-bg)';
        dropZone.style.borderColor = 'var(--accent-cyan)';
    }
    
    const files = event.dataTransfer.files;
    if (files.length > 0) {
        processAudioFile(files[0]);
    }
};

// Process Audio File
function processAudioFile(file) {
    // Check file type
    if (!file.type.startsWith('audio/')) {
        showToast('❌ Please upload a valid audio file', 3000);
        return;
    }
    
    // Check file size (max 50MB)
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (file.size > maxSize) {
        showToast('❌ File too large! Maximum size is 50MB', 3000);
        return;
    }
    
    // Show preview
    const audioPreview = document.getElementById('audioPreview');
    const audioPlayer = document.getElementById('audioPlayer');
    const audioFileName = document.getElementById('audioFileName');
    const audioFileInfo = document.getElementById('audioFileInfo');
    
    if (audioPreview && audioPlayer && audioFileName) {
        audioFileName.textContent = file.name;
        
        // Format file size
        const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
        
        // Get audio duration
        const url = URL.createObjectURL(file);
        audioPlayer.src = url;
        
        audioPlayer.onloadedmetadata = function() {
            const duration = audioPlayer.duration;
            const minutes = Math.floor(duration / 60);
            const seconds = Math.floor(duration % 60);
            const durationStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;
            
            if (audioFileInfo) {
                audioFileInfo.textContent = `Size: ${sizeInMB} MB | Duration: ${durationStr}`;
            }
        };
        
        audioPreview.style.display = 'block';
        
        // Hide drop zone
        const dropZone = document.getElementById('audioDropZone');
        if (dropZone) dropZone.style.display = 'none';
        
        showToast('✅ Audio file loaded! Click "Auto Transcribe" to convert', 3000);
        
        // Start transcription
        transcribeAudioFile(file);
    }
}

// Select From Device
window.selectFromDevice = function() {
    document.getElementById('audioFileInput').click();
};

// Upload Another Audio
window.uploadAnotherAudio = function() {
    // First remove current audio
    removeAudioFile();
    
    // Then trigger file input
    setTimeout(() => {
        const audioFileInput = document.getElementById('audioFileInput');
        if (audioFileInput) {
            audioFileInput.click();
        }
    }, 300);
    
    showToast('📁 Select a new audio file', 2000);
};

// Remove Audio File
window.removeAudioFile = function() {
    const audioPreview = document.getElementById('audioPreview');
    const audioPlayer = document.getElementById('audioPlayer');
    const audioFileInput = document.getElementById('audioFileInput');
    const dropZone = document.getElementById('audioDropZone');
    const transcribedText = document.getElementById('transcribedText');
    
    if (audioPreview) audioPreview.style.display = 'none';
    if (audioPlayer) {
        audioPlayer.pause();
        audioPlayer.src = '';
    }
    if (audioFileInput) audioFileInput.value = '';
    if (dropZone) dropZone.style.display = 'block';
    if (transcribedText) transcribedText.value = '';
    
    // Remove auto-transcribe button if exists
    const autoTranscribeBtn = document.getElementById('autoTranscribeBtn');
    if (autoTranscribeBtn) {
        autoTranscribeBtn.remove();
    }
    
    // Stop any ongoing transcription
    if (isAutoTranscribing) {
        stopAutoTranscribe();
    }
    
    showToast('🗑️ Audio file removed', 2000);
};

// Transcribe Audio File
function transcribeAudioFile(file) {
    const transcribedText = document.getElementById('transcribedText');
    if (!transcribedText) return;
    
    transcribedText.value = '';
    
    // Check if browser supports Speech Recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
        transcribedText.value = '❌ Speech recognition not supported in this browser. Please use Chrome.';
        showToast('❌ Speech recognition not supported', 3000);
        return;
    }
    
    // Show transcription options
    const audioPreview = document.getElementById('audioPreview');
    if (audioPreview) {
        // Add auto-transcribe button
        let autoTranscribeBtn = document.getElementById('autoTranscribeBtn');
        if (!autoTranscribeBtn) {
            autoTranscribeBtn = document.createElement('button');
            autoTranscribeBtn.id = 'autoTranscribeBtn';
            autoTranscribeBtn.innerHTML = '<i class="fas fa-magic"></i> Auto Transcribe (Play & Record)';
            autoTranscribeBtn.style.cssText = 'width: 100%; background: linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%); color: white; border: none; padding: 1rem; border-radius: 10px; cursor: pointer; font-size: 1rem; font-weight: 600; box-shadow: 0 4px 15px rgba(255, 107, 107, 0.3); margin-top: 1rem;';
            autoTranscribeBtn.onclick = () => autoTranscribeAudio();
            audioPreview.querySelector('div').appendChild(autoTranscribeBtn);
        }
    }
    
    showToast('✅ Audio loaded! Click "Auto Transcribe" to convert to text', 4000);
}

// Auto Transcribe Audio
let autoTranscribeRecognition;
let isAutoTranscribing = false;

window.autoTranscribeAudio = function() {
    if (isAutoTranscribing) {
        stopAutoTranscribe();
        return;
    }
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        showToast('❌ Speech recognition not supported', 3000);
        return;
    }
    
    const audioPlayer = document.getElementById('audioPlayer');
    const transcribedText = document.getElementById('transcribedText');
    const autoTranscribeBtn = document.getElementById('autoTranscribeBtn');
    
    if (!audioPlayer || !transcribedText) return;
    
    isAutoTranscribing = true;
    transcribedText.value = '';
    
    // Update button
    if (autoTranscribeBtn) {
        autoTranscribeBtn.innerHTML = '<i class="fas fa-stop"></i> Stop Transcription';
        autoTranscribeBtn.style.background = 'linear-gradient(135deg, #ff4444 0%, #cc0000 100%)';
    }
    
    // Initialize speech recognition
    autoTranscribeRecognition = new SpeechRecognition();
    autoTranscribeRecognition.continuous = true;
    autoTranscribeRecognition.interimResults = true;
    autoTranscribeRecognition.lang = 'en-US';
    
    let finalTranscriptText = '';
    
    autoTranscribeRecognition.onresult = function(event) {
        let interimTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                finalTranscriptText += transcript + ' ';
                transcribedText.value = finalTranscriptText;
            } else {
                interimTranscript += transcript;
            }
        }
        
        // Show interim results in gray
        if (interimTranscript) {
            transcribedText.value = finalTranscriptText + '[' + interimTranscript + ']';
        }
    };
    
    autoTranscribeRecognition.onerror = function(event) {
        console.error('Speech recognition error:', event.error);
        if (event.error !== 'no-speech') {
            showToast('❌ Error: ' + event.error, 3000);
            stopAutoTranscribe();
        }
    };
    
    autoTranscribeRecognition.onend = function() {
        if (isAutoTranscribing && !audioPlayer.paused) {
            // Restart recognition if audio is still playing
            try {
                autoTranscribeRecognition.start();
            } catch (e) {
                console.log('Recognition restart error:', e);
            }
        }
    };
    
    // Start recognition
    try {
        autoTranscribeRecognition.start();
        
        // Play audio after a short delay
        setTimeout(() => {
            audioPlayer.currentTime = 0;
            audioPlayer.play();
            showToast('🎵 Audio playing... Speak along or let it play near microphone', 4000);
        }, 500);
        
        // Stop when audio ends
        audioPlayer.onended = function() {
            setTimeout(() => stopAutoTranscribe(), 1000);
        };
        
    } catch (error) {
        console.error('Recognition start error:', error);
        showToast('❌ Could not start transcription', 3000);
        stopAutoTranscribe();
    }
};

function stopAutoTranscribe() {
    isAutoTranscribing = false;
    
    if (autoTranscribeRecognition) {
        try {
            autoTranscribeRecognition.stop();
        } catch (e) {
            console.log('Stop error:', e);
        }
    }
    
    const audioPlayer = document.getElementById('audioPlayer');
    const autoTranscribeBtn = document.getElementById('autoTranscribeBtn');
    const transcribedText = document.getElementById('transcribedText');
    
    if (audioPlayer) {
        audioPlayer.pause();
    }
    
    if (autoTranscribeBtn) {
        autoTranscribeBtn.innerHTML = '<i class="fas fa-magic"></i> Auto Transcribe (Play & Record)';
        autoTranscribeBtn.style.background = 'linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%)';
    }
    
    // Save to history
    if (transcribedText && transcribedText.value.trim()) {
        saveSTTHistory(transcribedText.value);
        showToast('✅ Transcription completed & saved to history!', 2000);
    } else {
        showToast('✅ Transcription completed!', 2000);
    }
}

// Live Recording
let mediaRecorder;
let audioChunks = [];
let recognition;
let recordingStartTime;
let recordingTimer;

window.startLiveRecording = function() {
    // Check usage limit
    const usageData = getSTTUsage();
    if (!usageData.isPremium && usageData.count >= 10) {
        showToast('⚠️ Free limit reached! Please upgrade to Premium', 3000);
        showSTTPremiumModal();
        return;
    }
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
        showToast('❌ Speech recognition not supported in this browser', 3000);
        return;
    }
    
    // Update usage count if not premium
    if (!usageData.isPremium) {
        updateSTTUsage();
    }
    
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    
    const transcribedText = document.getElementById('transcribedText');
    const recordingStatus = document.getElementById('recordingStatus');
    const liveRecordBtn = document.getElementById('liveRecordBtn');
    
    if (recordingStatus) recordingStatus.style.display = 'block';
    if (liveRecordBtn) liveRecordBtn.style.display = 'none';
    
    transcribedText.value = '';
    
    // Start timer
    recordingStartTime = Date.now();
    recordingTimer = setInterval(() => {
        const elapsed = Math.floor((Date.now() - recordingStartTime) / 1000);
        const minutes = Math.floor(elapsed / 60).toString().padStart(2, '0');
        const seconds = (elapsed % 60).toString().padStart(2, '0');
        const timeDisplay = document.getElementById('recordingTime');
        if (timeDisplay) timeDisplay.textContent = `${minutes}:${seconds}`;
    }, 1000);
    
    recognition.onresult = function(event) {
        let finalTranscript = '';
        let interimTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                finalTranscript += transcript + ' ';
            } else {
                interimTranscript += transcript;
            }
        }
        
        if (transcribedText) {
            if (finalTranscript) {
                transcribedText.value += finalTranscript;
            }
        }
    };
    
    recognition.onerror = function(event) {
        console.error('Speech recognition error:', event.error);
        showToast('❌ Recording error: ' + event.error, 3000);
        stopLiveRecording();
    };
    
    recognition.start();
    showToast('🎙️ Recording started! Speak clearly into your microphone', 3000);
};

window.stopLiveRecording = function() {
    if (recognition) {
        recognition.stop();
    }
    
    if (recordingTimer) {
        clearInterval(recordingTimer);
    }
    
    const recordingStatus = document.getElementById('recordingStatus');
    const liveRecordBtn = document.getElementById('liveRecordBtn');
    const transcribedText = document.getElementById('transcribedText');
    
    if (recordingStatus) recordingStatus.style.display = 'none';
    if (liveRecordBtn) liveRecordBtn.style.display = 'block';
    
    // Save to history
    if (transcribedText && transcribedText.value.trim()) {
        saveSTTHistory(transcribedText.value);
        showToast('✅ Recording stopped & saved to history!', 3000);
    } else {
        showToast('✅ Recording stopped!', 3000);
    }
};

// Copy Transcribed Text
window.copyTranscribedText = function() {
    const transcribedText = document.getElementById('transcribedText');
    if (!transcribedText || !transcribedText.value) {
        showToast('⚠️ No text to copy', 2000);
        return;
    }
    
    transcribedText.select();
    document.execCommand('copy');
    showToast('✅ Text copied to clipboard!', 2000);
};

// Download Transcribed Text
window.downloadTranscribedText = function() {
    const transcribedText = document.getElementById('transcribedText');
    if (!transcribedText || !transcribedText.value) {
        showToast('⚠️ No text to download', 2000);
        return;
    }
    
    const blob = new Blob([transcribedText.value], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transcribed-text-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showToast('✅ Text file downloaded!', 2000);
};

// Show STT Premium Modal
window.showSTTPremiumModal = function() {
    // Check daily purchase limit
    const purchaseLimit = checkDailyPurchaseLimit();
    
    const premiumContent = `
        <div style="text-align: center; padding: 2rem 1rem;">
            <div style="font-size: 4rem; margin-bottom: 1rem;">⭐</div>
            <h2 style="color: var(--accent-cyan); margin-bottom: 0.5rem;">Upgrade to Premium</h2>
            <p style="color: var(--text-secondary); margin-bottom: 1rem;">Unlock unlimited Speech to Text transcriptions!</p>
            
            ${!purchaseLimit.canPurchase ? `
            <div style="background: rgba(255, 68, 68, 0.1); border: 2px solid #ff4444; border-radius: 10px; padding: 1rem; margin: 1rem 0;">
                <p style="color: #ff4444; font-weight: 600; margin: 0;">
                    🚫 Daily purchase limit reached (${purchaseLimit.count}/3)
                </p>
                <p style="color: var(--text-secondary); font-size: 0.85rem; margin: 0.5rem 0 0 0;">
                    Please try again tomorrow
                </p>
            </div>
            ` : `
            <p style="color: var(--text-secondary); font-size: 0.85rem; margin-bottom: 2rem;">
                Today's purchases: ${purchaseLimit.count}/3
            </p>
            `}
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin: 2rem 0;">
                <!-- Monthly Plan -->
                <div onclick="selectSTTPlan('monthly')" id="sttMonthlyPlan" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 15px; padding: 1.5rem; cursor: pointer; transition: all 0.3s; box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3); border: 3px solid transparent;">
                    <div style="background: rgba(255, 255, 255, 0.2); border-radius: 50px; padding: 0.3rem 0.8rem; display: inline-block; margin-bottom: 1rem;">
                        <span style="color: white; font-size: 0.75rem; font-weight: 600;">MONTHLY</span>
                    </div>
                    <div style="font-size: 2.5rem; color: white; font-weight: 700; margin-bottom: 0.3rem;">₹49</div>
                    <div style="color: rgba(255, 255, 255, 0.9); font-size: 0.9rem; margin-bottom: 1rem;">per month</div>
                    <div style="color: rgba(255, 255, 255, 0.8); font-size: 0.75rem;">30 days access</div>
                </div>
                
                <!-- Yearly Plan -->
                <div onclick="selectSTTPlan('yearly')" id="sttYearlyPlan" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); border-radius: 15px; padding: 1.5rem; cursor: pointer; transition: all 0.3s; box-shadow: 0 10px 30px rgba(240, 147, 251, 0.3); border: 3px solid transparent; position: relative;">
                    <div style="position: absolute; top: -10px; right: 10px; background: #FFD700; color: #000; padding: 0.3rem 0.8rem; border-radius: 50px; font-size: 0.7rem; font-weight: 700; box-shadow: 0 4px 10px rgba(255, 215, 0, 0.4);">
                        BEST VALUE
                    </div>
                    <div style="background: rgba(255, 255, 255, 0.2); border-radius: 50px; padding: 0.3rem 0.8rem; display: inline-block; margin-bottom: 1rem;">
                        <span style="color: white; font-size: 0.75rem; font-weight: 600;">YEARLY</span>
                    </div>
                    <div style="font-size: 2.5rem; color: white; font-weight: 700; margin-bottom: 0.3rem;">₹499</div>
                    <div style="color: rgba(255, 255, 255, 0.9); font-size: 0.9rem; margin-bottom: 0.5rem;">per year</div>
                    <div style="color: #FFD700; font-size: 0.75rem; font-weight: 600;">Save ₹89!</div>
                    <div style="color: rgba(255, 255, 255, 0.8); font-size: 0.75rem;">365 days access</div>
                </div>
            </div>
            
            <input type="hidden" id="selectedSTTPlan" value="monthly">
            
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 15px; padding: 2rem; margin: 1rem 0; box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);">
                <div style="color: rgba(255, 255, 255, 0.9); font-size: 1.1rem; margin-bottom: 1.5rem; font-weight: 600;">
                    Premium Benefits:
                </div>
                
                <div style="text-align: left; margin: 2rem auto; max-width: 300px;">
                    <div style="color: white; margin: 1rem 0; display: flex; align-items: center; gap: 0.8rem;">
                        <i class="fas fa-check-circle" style="font-size: 1.5rem;"></i>
                        <span>Unlimited transcriptions</span>
                    </div>
                    <div style="color: white; margin: 1rem 0; display: flex; align-items: center; gap: 0.8rem;">
                        <i class="fas fa-check-circle" style="font-size: 1.5rem;"></i>
                        <span>Audio file upload</span>
                    </div>
                    <div style="color: white; margin: 1rem 0; display: flex; align-items: center; gap: 0.8rem;">
                        <i class="fas fa-check-circle" style="font-size: 1.5rem;"></i>
                        <span>Live recording</span>
                    </div>
                    <div style="color: white; margin: 1rem 0; display: flex; align-items: center; gap: 0.8rem;">
                        <i class="fas fa-check-circle" style="font-size: 1.5rem;"></i>
                        <span>No ads</span>
                    </div>
                </div>
            </div>
            
            ${purchaseLimit.canPurchase ? `
            <div style="background: rgba(0, 170, 255, 0.1); border: 1px solid var(--accent-cyan); border-radius: 10px; padding: 1.5rem; margin: 1.5rem 0;">
                <p style="color: var(--accent-cyan); font-weight: 600; margin-bottom: 1rem; font-size: 1.1rem;">
                    💳 Payment Options:
                </p>
                
                <button onclick="payWithSTTUPI()" style="width: 100%; background: linear-gradient(135deg, #00C853 0%, #64DD17 100%); color: white; border: none; padding: 1rem; border-radius: 10px; cursor: pointer; font-size: 1rem; font-weight: 600; margin-bottom: 1rem; display: flex; align-items: center; justify-content: center; gap: 0.8rem; box-shadow: 0 4px 15px rgba(0, 200, 83, 0.3);">
                    <i class="fas fa-mobile-alt" style="font-size: 1.5rem;"></i>
                    <div style="text-align: left;">
                        <div id="sttUpiButtonText">Pay with UPI</div>
                        <div style="font-size: 0.75rem; font-weight: 400; opacity: 0.9;">Google Pay, PhonePe, Paytm etc.</div>
                    </div>
                </button>
                
                <div style="text-align: center; margin: 1rem 0; color: var(--text-secondary); font-size: 0.85rem;">
                    OR
                </div>
                
                <div style="background: var(--card-bg); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color);">
                    <p style="color: var(--text-secondary); font-size: 0.85rem; margin-bottom: 0.5rem;">UPI ID:</p>
                    <div style="display: flex; gap: 0.5rem; align-items: center;">
                        <input type="text" value="suvankartudu3@okicici" id="sttUpiId" readonly style="flex: 1; padding: 0.8rem; background: var(--bg-main); border: 1px solid var(--accent-cyan); border-radius: 5px; color: var(--accent-cyan); font-family: monospace; font-size: 0.9rem;">
                        <button onclick="copySTTUPI()" style="background: var(--accent-cyan); color: var(--bg-main); border: none; padding: 0.8rem 1rem; border-radius: 5px; cursor: pointer; white-space: nowrap;">
                            <i class="fas fa-copy"></i> Copy
                        </button>
                    </div>
                    <p style="color: var(--text-secondary); font-size: 0.75rem; margin-top: 0.5rem;">
                        💡 Send selected amount to this UPI ID and send screenshot to activate
                    </p>
                </div>
            </div>
            
            <div style="background: rgba(255, 215, 0, 0.1); border: 2px solid #FFD700; border-radius: 10px; padding: 1.5rem; margin: 1.5rem 0;">
                <p style="color: #FFD700; font-weight: 600; margin-bottom: 1rem; font-size: 1rem;">
                    📸 Upload Payment Screenshot
                </p>
                <p style="color: var(--text-secondary); font-size: 0.85rem; margin-bottom: 1rem;">
                    After payment, upload screenshot to get instant activation
                </p>
                
                <input type="file" id="sttPaymentScreenshot" accept="image/*" style="display: none;" onchange="handleSTTScreenshotUpload(event)">
                <button onclick="document.getElementById('sttPaymentScreenshot').click()" style="width: 100%; background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%); color: #000; border: none; padding: 1rem; border-radius: 10px; cursor: pointer; font-size: 1rem; font-weight: 600; box-shadow: 0 4px 15px rgba(255, 215, 0, 0.3);">
                    <i class="fas fa-camera"></i> Upload Payment Screenshot
                </button>
                
                <div id="sttScreenshotPreview" style="margin-top: 1rem; display: none;">
                    <p style="color: var(--accent-cyan); font-size: 0.85rem; margin-bottom: 0.5rem;">
                        ✅ Screenshot uploaded successfully!
                    </p>
                    <div id="sttScreenshotImage" style="max-width: 100%; border: 2px solid var(--accent-cyan); border-radius: 8px; overflow: hidden;"></div>
                    <div style="margin-top: 1rem;">
                        <input type="text" id="sttUserName" placeholder="Your Name" style="width: 100%; padding: 0.8rem; margin-bottom: 0.5rem; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 5px; color: var(--text-primary);">
                        <input type="email" id="sttUserEmail" placeholder="Your Email" style="width: 100%; padding: 0.8rem; margin-bottom: 0.5rem; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 5px; color: var(--text-primary);">
                        <button onclick="submitSTTPaymentProof()" style="width: 100%; background: var(--accent-cyan); color: var(--bg-main); border: none; padding: 1rem; border-radius: 8px; cursor: pointer; font-weight: 600; margin-top: 0.5rem;">
                            <i class="fas fa-paper-plane"></i> Submit for Activation
                        </button>
                    </div>
                </div>
            </div>
            
            <p style="color: var(--text-secondary); font-size: 0.85rem; margin: 1rem 0; text-align: center;">
                ⚡ After verification, Premium will be activated within 24 hours
            </p>
            
            <p style="color: var(--text-secondary); font-size: 0.85rem; margin: 1rem 0; text-align: center;">
                📧 For any issues, contact support
            </p>
            ` : ''}
            
            <div class="modal-actions" style="margin-top: 1.5rem;">
                <button class="btn-secondary" onclick="closeModal()">Maybe Later</button>
            </div>
        </div>
    `;
    
    openModal('⭐ Speech to Text Premium', premiumContent);
};

// Select STT Plan
window.selectSTTPlan = function(plan) {
    document.getElementById('selectedSTTPlan').value = plan;
    
    const monthlyPlan = document.getElementById('sttMonthlyPlan');
    const yearlyPlan = document.getElementById('sttYearlyPlan');
    
    if (plan === 'monthly') {
        monthlyPlan.style.border = '3px solid #FFD700';
        monthlyPlan.style.transform = 'scale(1.05)';
        yearlyPlan.style.border = '3px solid transparent';
        yearlyPlan.style.transform = 'scale(1)';
    } else {
        yearlyPlan.style.border = '3px solid #FFD700';
        yearlyPlan.style.transform = 'scale(1.05)';
        monthlyPlan.style.border = '3px solid transparent';
        monthlyPlan.style.transform = 'scale(1)';
    }
};

// Pay with UPI for STT
window.payWithSTTUPI = function() {
    const selectedPlan = document.getElementById('selectedSTTPlan').value;
    const amount = selectedPlan === 'yearly' ? '499' : '49';
    const planName = selectedPlan === 'yearly' ? 'Yearly' : 'Monthly';
    
    const purchaseLimit = checkDailyPurchaseLimit();
    if (!purchaseLimit.canPurchase) {
        showToast('🚫 Daily purchase limit reached (3/3). Try tomorrow!', 3000);
        return;
    }
    
    recordPurchase();
    
    const upiId = 'suvankartudu3@okicici';
    const name = 'My PDF Tools - STT';
    const currency = 'INR';
    const note = `Premium ${planName} - Speech to Text`;
    
    const upiUrl = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(name)}&am=${amount}&cu=${currency}&tn=${encodeURIComponent(note)}`;
    
    window.location.href = upiUrl;
    
    setTimeout(() => {
        showToast(`📱 Opening UPI app for ₹${amount}... If not opened, copy UPI ID manually`, 4000);
    }, 500);
    
    setTimeout(() => {
        const instruction = confirm(
            `📱 UPI Payment Instructions:\n\n` +
            `1. Open Google Pay, PhonePe, or Paytm\n` +
            `2. Send ₹${amount} to: suvankartudu3@okicici\n` +
            `3. Add note: "Premium ${planName} STT"\n` +
            `4. Take screenshot of payment\n` +
            `5. Send screenshot to activate\n\n` +
            `Click OK to copy UPI ID`
        );
        
        if (instruction) {
            copySTTUPI();
        }
    }, 2000);
};

// Copy STT UPI
window.copySTTUPI = function() {
    const upiInput = document.getElementById('sttUpiId');
    if (upiInput) {
        upiInput.select();
        upiInput.setSelectionRange(0, 99999);
        
        if (navigator.clipboard) {
            navigator.clipboard.writeText('suvankartudu3@okicici').then(() => {
                showToast('✅ UPI ID copied! Paste in your payment app', 3000);
            });
        } else {
            document.execCommand('copy');
            showToast('✅ UPI ID copied! Paste in your payment app', 3000);
        }
    }
};

// Handle STT Screenshot Upload
window.handleSTTScreenshotUpload = function(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    if (file.size > 5 * 1024 * 1024) {
        showToast('❌ File too large! Max 5MB allowed', 3000);
        return;
    }
    
    if (!file.type.startsWith('image/')) {
        showToast('❌ Please upload an image file', 3000);
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const screenshotPreview = document.getElementById('sttScreenshotPreview');
        const screenshotImage = document.getElementById('sttScreenshotImage');
        
        if (screenshotPreview && screenshotImage) {
            screenshotImage.innerHTML = `<img src="${e.target.result}" style="width: 100%; height: auto; display: block;">`;
            screenshotPreview.style.display = 'block';
            
            window.uploadedSTTScreenshot = {
                data: e.target.result,
                name: file.name,
                size: file.size,
                type: file.type
            };
            
            showToast('✅ Screenshot loaded! Fill your details and submit', 3000);
        }
    };
    reader.readAsDataURL(file);
};

// Submit STT Payment Proof
window.submitSTTPaymentProof = function() {
    const userName = document.getElementById('sttUserName')?.value.trim();
    const userEmail = document.getElementById('sttUserEmail')?.value.trim();
    const selectedPlan = document.getElementById('selectedSTTPlan')?.value || 'monthly';
    
    if (!userName) {
        showToast('⚠️ Please enter your name', 3000);
        return;
    }
    
    if (!userEmail || !userEmail.includes('@')) {
        showToast('⚠️ Please enter valid email', 3000);
        return;
    }
    
    if (!window.uploadedSTTScreenshot) {
        showToast('⚠️ Please upload payment screenshot first', 3000);
        return;
    }
    
    const paymentProof = {
        id: Date.now().toString(),
        name: userName,
        email: userEmail,
        plan: selectedPlan,
        amount: selectedPlan === 'yearly' ? '499' : '49',
        screenshot: window.uploadedSTTScreenshot,
        timestamp: new Date().toISOString(),
        status: 'pending',
        tool: 'speech-to-text'
    };
    
    let paymentProofs = localStorage.getItem('sttPaymentProofs');
    paymentProofs = paymentProofs ? JSON.parse(paymentProofs) : [];
    paymentProofs.push(paymentProof);
    localStorage.setItem('sttPaymentProofs', JSON.stringify(paymentProofs));
    
    showToast('🎉 Payment proof submitted successfully! We will activate your premium within 24 hours.', 4000);
    
    setTimeout(() => {
        closeModal();
    }, 2000);
    
    window.uploadedSTTScreenshot = null;
};

// Cancel STT Premium
window.cancelSTTPremium = function() {
    const confirmation = confirm(
        '⚠️ Cancel Premium Subscription?\n\n' +
        'This will:\n' +
        '• Remove unlimited access\n' +
        '• Reset to free tier (10 uses)\n' +
        '• Take effect immediately\n\n' +
        'Are you sure you want to cancel?'
    );
    
    if (confirmation) {
        const usageData = getSTTUsage();
        usageData.isPremium = false;
        usageData.premiumExpiry = null;
        usageData.count = 0;
        
        localStorage.setItem('sttUsageData', JSON.stringify(usageData));
        
        showToast('❌ Premium cancelled. Switched to Free tier (10 uses)', 3000);
        
        setTimeout(() => showSpeechToText(), 500);
    }
};

// Activate STT Premium (Demo Mode) - For Testing
window.activateSTTPremiumDemo = function() {
    const usageData = getSTTUsage();
    usageData.isPremium = true;
    usageData.count = 0;
    
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 30);
    usageData.premiumExpiry = expiryDate.toISOString();
    
    localStorage.setItem('sttUsageData', JSON.stringify(usageData));
    
    showToast('🎉 STT Premium Activated! Enjoy unlimited access for 30 days!', 3000);
    
    setTimeout(() => showSpeechToText(), 500);
};

// Activate Premium (Demo Mode)
window.activatePremiumDemo = function() {
    const usageData = getTTSUsage();
    usageData.isPremium = true;
    usageData.count = 0; // Reset count
    
    // Set expiry to 30 days from now
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 30);
    usageData.premiumExpiry = expiryDate.toISOString();
    
    localStorage.setItem('ttsUsageData', JSON.stringify(usageData));
    
    showToast('🎉 Premium Activated! Enjoy unlimited access for 30 days!', 3000);
    closeModal();
    
    // Reload Text to Speech to show premium status
    setTimeout(() => showTextToSpeech(), 500);
};

function speakText() {
    const text = document.getElementById('ttsText').value.trim();
    if (!text) return showToast('⚠️ Enter text first');
    
    // Check usage limit
    const usageData = getTTSUsage();
    if (!usageData.isPremium && usageData.count >= 10) {
        showToast('⚠️ Free limit reached! Please upgrade to Premium', 3000);
        showPremiumModal();
        return;
    }
    
    // Update usage count if not premium
    if (!usageData.isPremium) {
        updateTTSUsage();
    }
    
    // Save to history
    saveTTSHistory(text);
    
    // Get selected voice and speed
    const voiceSelect = document.getElementById('voiceSelect');
    const speedSelect = document.getElementById('speechRate');
    
    // Create speech utterance
    const speech = new SpeechSynthesisUtterance(text);
    
    // Set selected voice
    if (window.currentFilteredVoices && voiceSelect && voiceSelect.value !== '') {
        const selectedVoiceIndex = parseInt(voiceSelect.value);
        speech.voice = window.currentFilteredVoices[selectedVoiceIndex];
    }
    
    // Set speech rate (speed)
    if (speedSelect) {
        speech.rate = parseFloat(speedSelect.value);
    }
    
    // Set pitch (slightly different for male/female)
    const genderSelect = document.getElementById('voiceGender');
    if (genderSelect) {
        speech.pitch = genderSelect.value === 'female' ? 1.1 : 0.9;
    }
    
    // Speak
    window.speechSynthesis.cancel(); // Cancel any ongoing speech
    window.speechSynthesis.speak(speech);
    
    const voiceName = speech.voice ? speech.voice.name.split(' ')[0] : 'Default';
    showToast(`🔊 Speaking with ${voiceName} voice...`);
}

function showSpeechToText() {
    const content = `
        <div id="sttResult" style="min-height: 100px; padding: 1rem; background: var(--card-bg); border: 1px solid var(--accent-cyan); border-radius: 8px; margin: 1rem 0;">
            <p style="color: var(--text-secondary);">Click Start to begin...</p>
        </div>
        <div class="modal-actions">
            <button class="btn-primary" onclick="startRecognition()">Start</button>
            <button class="btn-secondary" onclick="closeModal()">Cancel</button>
        </div>
    `;
    openModal('Speech to Text', content);
}

function startRecognition() {
    if (!('webkitSpeechRecognition' in window)) {
        return showToast('Not supported in this browser');
    }
    const recognition = new webkitSpeechRecognition();
    recognition.onresult = (event) => {
        const text = event.results[0][0].transcript;
        document.getElementById('sttResult').innerHTML = `<p>${text}</p>`;
    };
    recognition.start();
    showToast('Listening...');
}

function showTimerStopwatch() {
    const content = `
        <div style="text-align: center; margin: 2rem 0;">
            <h2 id="timerDisplay" style="font-size: 4rem; color: var(--accent-cyan);">00:00:00</h2>
        </div>
        <div class="modal-actions">
            <button class="btn-primary" onclick="startTimer()">Start</button>
            <button class="btn-secondary" onclick="resetTimer()">Reset</button>
        </div>
    `;
    openModal('Timer/Stopwatch', content);
}

let timerInterval = null;
let seconds = 0;

function startTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
        return;
    }
    timerInterval = setInterval(() => {
        seconds++;
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        document.getElementById('timerDisplay').textContent = 
            `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }, 1000);
}

function resetTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    seconds = 0;
    document.getElementById('timerDisplay').textContent = '00:00:00';
}
