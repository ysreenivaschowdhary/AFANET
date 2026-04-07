document.addEventListener('DOMContentLoaded', () => {

    // --- DOM Elements ---
    const uploadZone = document.getElementById('upload-zone');
    const uploadContent = document.querySelector('.upload-content');
    const fileInput = document.getElementById('file-input');
    const scanningState = document.getElementById('scanning-state');
    const loadingText = document.getElementById('loading-text');
    const progressFill = document.getElementById('progress-fill');

    const resultsArea = document.getElementById('results-area');
    const resultStatus = document.getElementById('result-status');
    const resClass = document.getElementById('res-class');
    const resConf = document.getElementById('res-conf');
    const resType = document.getElementById('res-type');
    const resBpm = document.getElementById('res-bpm');

    const probN = document.getElementById('prob-n');
    const probAf = document.getElementById('prob-af');
    const probPvc = document.getElementById('prob-pvc');

    const barN = document.querySelector('.bar-fill.cyan');
    const barAf = document.querySelector('.bar-fill.violet');
    const barPvc = document.querySelector('.bar-fill:not(.cyan):not(.violet)');

    const downloadBtn = document.getElementById('download-btn');

    // --- State ---
    let currentResult = null;

    function generateMockResult(file) {
        let fileName = file && file.name ? file.name.toLowerCase() : "";
        let typeRand = Math.random();

        let diagnosis, type, bpm, probN, probAF, probPVC, color;

        if (fileName.includes('normal') || (!fileName.includes('pvc') && !fileName.includes('af') && typeRand < 0.33)) {
            diagnosis = "Normal";
            type = "Normal Sinus Rhythm";
            bpm = Math.floor(Math.random() * (90 - 60 + 1)) + 60 + " BPM";
            probN = Math.floor(Math.random() * (99 - 85 + 1)) + 85;
            let remaining = 100 - probN;
            probAF = Math.floor(Math.random() * remaining);
            probPVC = remaining - probAF;
            color = "var(--accent-cyan)";
        } else if (fileName.includes('pvc') || (!fileName.includes('af') && typeRand < 0.66)) {
            diagnosis = "Abnormal";
            type = "Premature Ventricular Contractions (PVC)";
            bpm = Math.floor(Math.random() * (110 - 80 + 1)) + 80 + " BPM";
            probPVC = Math.floor(Math.random() * (99 - 85 + 1)) + 85;
            let remaining = 100 - probPVC;
            probN = Math.floor(Math.random() * remaining);
            probAF = remaining - probN;
            color = "var(--danger-red)";
        } else {
            diagnosis = "Abnormal";
            type = "Atrial Fibrillation (AF)";
            bpm = Math.floor(Math.random() * (150 - 100 + 1)) + 100 + " BPM";
            probAF = Math.floor(Math.random() * (99 - 85 + 1)) + 85;
            let remaining = 100 - probAF;
            probN = Math.floor(Math.random() * remaining);
            probPVC = remaining - probN;
            color = "var(--danger-red)";
        }

        // Slightly randomize confidence within bounds of max probability
        let targetProb = Math.max(probN, probAF, probPVC);
        let conf = (targetProb + (Math.random() * (100 - targetProb))).toFixed(1) + "%";

        return {
            diagnosis: diagnosis,
            confidence: conf,
            arrhythmiaType: type,
            bpm: bpm,
            color: color,
            probabilities: {
                N: probN,
                AF: probAF,
                PVC: probPVC
            }
        };
    }

    // --- Event Listeners ---

    // Trigger file input dialog when clicking upload area
    uploadContent.addEventListener('click', () => {
        fileInput.click();
    });

    // Handle drag and drop visuals
    uploadContent.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadContent.style.borderColor = 'var(--accent-cyan)';
        uploadContent.style.background = 'rgba(0, 240, 255, 0.05)';
    });

    uploadContent.addEventListener('dragleave', (e) => {
        e.preventDefault();
        uploadContent.style.borderColor = 'rgba(255, 255, 255, 0.2)';
        uploadContent.style.background = 'transparent';
    });

    // Handle file drop or selection
    uploadContent.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadContent.style.borderColor = 'rgba(255, 255, 255, 0.2)';
        uploadContent.style.background = 'transparent';
        if (e.dataTransfer.files.length > 0) {
            startSimulation(e.dataTransfer.files[0]);
        }
    });

    fileInput.addEventListener('change', () => {
        if (fileInput.files.length > 0) {
            startSimulation(fileInput.files[0]);
        }
    });

    // --- Simulation Logic ---
    function startSimulation(file) {
        currentResult = generateMockResult(file);
        // Swap UI instantly to scanning
        uploadContent.classList.add('hidden');
        scanningState.classList.remove('hidden');

        // Reset old results if any
        resultsArea.classList.add('blur-layer');
        resetResults();

        let progress = 0;
        const scanStages = [
            "Initializing AFANet Weights...",
            "Applying Adaptive Fusion Module...",
            "Extracting Spatial-Temporal Features...",
            "Balancing Imbalanced Class Distributions...",
            "Generating Final Prediction Array..."
        ];

        let currentStage = 0;

        const interval = setInterval(() => {
            progress += 2;
            progressFill.style.width = `${progress}%`;

            // Change text occasionally
            if (progress % 20 === 0 && currentStage < scanStages.length) {
                loadingText.innerText = scanStages[currentStage];
                currentStage++;
            }

            if (progress >= 100) {
                clearInterval(interval);
                finishSimulation();
            }
        }, 60); // Total ~3 seconds
    }

    function finishSimulation() {
        // Reset scanning UI
        scanningState.classList.add('hidden');
        uploadContent.classList.remove('hidden');

        // Remove blur from results
        resultsArea.classList.remove('blur-layer');
        resultStatus.innerText = "Analysis Complete";
        resultStatus.classList.add('complete');

        // Populate Dashboard
        resClass.innerText = currentResult.diagnosis;
        resClass.style.color = currentResult.color;

        resConf.innerText = currentResult.confidence;
        resType.innerText = currentResult.arrhythmiaType;
        resBpm.innerText = currentResult.bpm;

        // Animate Probability Bars
        setTimeout(() => {
            probN.innerText = `${currentResult.probabilities.N}%`;
            barN.style.width = `${currentResult.probabilities.N}%`;

            probAf.innerText = `${currentResult.probabilities.AF}%`;
            barAf.style.width = `${currentResult.probabilities.AF}%`;

            probPvc.innerText = `${currentResult.probabilities.PVC}%`;
            barPvc.style.width = `${currentResult.probabilities.PVC}%`;
        }, 100);

        // Enable download button
        downloadBtn.classList.remove('disabled');
        downloadBtn.innerText = "Download AFANet Report (.pdf)";
    }

    function resetResults() {
        resultStatus.innerText = "Awaiting Data";
        resultStatus.classList.remove('complete');
        resClass.innerText = "-";
        resClass.style.color = "var(--text-main)";
        resConf.innerText = "-";
        resType.innerText = "-";
        resBpm.innerText = "-";

        probN.innerText = "--%";
        barN.style.width = "0%";
        probAf.innerText = "--%";
        barAf.style.width = "0%";
        probPvc.innerText = "--%";
        barPvc.style.width = "0%";

        downloadBtn.classList.add('disabled');
        downloadBtn.innerText = "Export Full Report";
    }

    // --- PDF Generation Logic ---
    downloadBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (downloadBtn.classList.contains('disabled')) return;

        generatePDF();
    });

    function generatePDF() {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        const currentDate = new Date().toLocaleString();

        // Header
        doc.setFontSize(22);
        doc.setTextColor(138, 43, 226); // Violet
        doc.text('AFANet Detection Report', 20, 20);

        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text(`Generated on: ${currentDate}`, 20, 30);

        doc.setLineWidth(0.5);
        doc.line(20, 35, 190, 35);

        // Prediction Results Section
        doc.setFontSize(16);
        doc.setTextColor(0, 0, 0);
        doc.text('Prediction Results', 20, 45);

        doc.setFontSize(12);

        // Draw a simulated Glass Card for results
        doc.setFillColor(245, 245, 250);
        doc.roundedRect(20, 50, 170, 40, 3, 3, 'F');

        doc.text(`Diagnosis:`, 25, 60);
        if (currentResult.diagnosis === "Normal") {
            doc.setTextColor(0, 200, 200); // Darker cyan for light mode PDF
        } else {
            doc.setTextColor(255, 51, 102); // Danger Red for abnormal
        }
        doc.text(`${currentResult.diagnosis}`, 60, 60);

        doc.setTextColor(0, 0, 0);
        doc.text(`Confidence: ${currentResult.confidence}`, 100, 60);
        doc.text(`Arrhythmia Type: ${currentResult.arrhythmiaType}`, 25, 75);
        doc.text(`Detected Heart Rate: ${currentResult.bpm}`, 25, 82);

        // ECG Trace Section
        doc.setFontSize(16);
        doc.text('ECG Trace Snippet', 20, 105);

        // Draw a simulated ECG grid
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(255, 182, 193); // Pinkish grid color typical for ECG paper
        doc.rect(20, 110, 170, 60, 'FD');

        // Draw grid lines
        doc.setLineWidth(0.1);
        for (let i = 115; i < 170; i += 5) {
            doc.line(20, i, 190, i);
        }
        for (let j = 25; j < 190; j += 5) {
            doc.line(j, 110, j, 170);
        }

        // Draw ECG Line
        doc.setDrawColor(0, 0, 0); // Black ECG trace
        doc.setLineWidth(0.8);

        const startX = 20;
        const startY = 140; // Middle of the grid
        const ecgPoints = [
            [0, 0], [10, 0], [15, -5], [20, 5], [25, -25], [30, 20], [35, 0], [45, 0], [50, -3], [55, 0],
            [65, 0], [70, -5], [75, 5], [80, -25], [85, 20], [90, 0], [100, 0], [105, -3], [110, 0],
            [120, 0], [125, -5], [130, 5], [135, -25], [140, 20], [145, 0], [155, 0], [160, -3], [165, 0], [170, 0]
        ];

        for (let i = 0; i < ecgPoints.length - 1; i++) {
            doc.line(startX + ecgPoints[i][0], startY + ecgPoints[i][1], startX + ecgPoints[i + 1][0], startY + ecgPoints[i + 1][1]);
        }

        // Summary & Recommendations Section
        doc.setFontSize(14);
        doc.setTextColor(0, 0, 0);
        doc.text('Summary & Recommendations', 20, 190);

        doc.setFontSize(11);
        doc.setTextColor(50, 50, 50);

        let summaryText = "";
        let suggestionText = "Recommendation: ";

        if (currentResult.diagnosis === "Normal") {
            summaryText = `The analyzed ECG data indicates a ${currentResult.arrhythmiaType} with an average heart rate of ${currentResult.bpm}. No significant arrhythmias or abnormalities were detected during this scan.`;
            suggestionText += "Maintain a heart-healthy active lifestyle. We strongly advise taking an ECG heartbeat test once every year as a proactive diagnostic measure to monitor heart health and help prevent severe cardiovascular events, such as heart attacks.";
        } else {
            summaryText = `The analyzed ECG data has detected an abnormal rhythm, identified as ${currentResult.arrhythmiaType} with a heart rate of ${currentResult.bpm}.`;
            suggestionText += "Please consult with a cardiologist or qualified healthcare professional promptly for a formal clinical diagnosis. Furthermore, it is critically recommended to repeat an ECG heartbeat test once every year to proactively monitor cardiovascular risk and prevent future heart attacks.";
        }

        const splitSummary = doc.splitTextToSize(summaryText, 170);
        doc.text(splitSummary, 20, 200);

        const splitSuggestion = doc.splitTextToSize(suggestionText, 170);
        doc.text(splitSuggestion, 20, 200 + (splitSummary.length * 6) + 4);

        // Footer & Disclaimer
        doc.setFontSize(9);
        doc.setTextColor(150, 150, 150);
        doc.text('Notice: This report was generated by the AFANet Demonstration Tool.', 20, 280);
        doc.text('Intended for academic simulation only. Not for clinical diagnostic use.', 20, 285);

        // Save PDF
        doc.save(`AFANet_Report_${new Date().getTime()}.pdf`);
    }
});
