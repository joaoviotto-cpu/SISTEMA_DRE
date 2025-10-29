// Variáveis globais
let expenseData = [];
let comparisonData1 = [];
let comparisonData2 = [];
let monthlyChart = null;
let categoryChart = null;
let comparisonMonthlyChart = null;
let comparisonCategoryChart = null;
let monthlyGrowthChart = null;
let yearlyComparisonChart = null;
let currentMode = 'single'; // 'single' ou 'comparison'

// Elementos DOM
const singleMode = document.getElementById('singleMode');
const compareMode = document.getElementById('compareMode');
const singleUploadSection = document.getElementById('singleUploadSection');
const comparisonSection = document.getElementById('comparisonSection');
const dataSection = document.getElementById('dataSection');
const comparisonResults = document.getElementById('comparisonResults');

// Elementos de upload único
const fileInput = document.getElementById('fileInput');
const uploadArea = document.getElementById('uploadArea');
const fileInfo = document.getElementById('fileInfo');
const fileName = document.getElementById('fileName');
const fileSize = document.getElementById('fileSize');
const removeFile = document.getElementById('removeFile');

// Elementos de comparação
const fileInput1 = document.getElementById('fileInput1');
const fileInput2 = document.getElementById('fileInput2');
const uploadArea1 = document.getElementById('uploadArea1');
const uploadArea2 = document.getElementById('uploadArea2');
const fileInfo1 = document.getElementById('fileInfo1');
const fileInfo2 = document.getElementById('fileInfo2');
const fileName1 = document.getElementById('fileName1');
const fileName2 = document.getElementById('fileName2');
const fileSize1 = document.getElementById('fileSize1');
const fileSize2 = document.getElementById('fileSize2');
const removeFile1 = document.getElementById('removeFile1');
const removeFile2 = document.getElementById('removeFile2');
const compareButton = document.getElementById('compareButton');

// Elementos comuns
const loading = document.getElementById('loading');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');

// Elementos de resumo
const totalMonths = document.getElementById('totalMonths');
const totalExpense = document.getElementById('totalExpense');
const averageExpense = document.getElementById('averageExpense');

// Elementos de controle
const chartType = document.getElementById('chartType');
const searchInput = document.getElementById('searchInput');
const monthFilter = document.getElementById('monthFilter');
const tableBody = document.getElementById('tableBody');

// Elementos de comparação
const comparisonSearchInput = document.getElementById('comparisonSearchInput');
const comparisonFilter = document.getElementById('comparisonFilter');
const comparisonTableBody = document.getElementById('comparisonTableBody');

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
});

function initializeEventListeners() {
    // Mode selection
    singleMode.addEventListener('click', () => switchMode('single'));
    compareMode.addEventListener('click', () => switchMode('comparison'));
    
    // Upload de arquivo único
    fileInput.addEventListener('change', handleFileSelect);
    removeFile.addEventListener('click', clearFile);
    
    // Upload de arquivos de comparação
    fileInput1.addEventListener('change', (e) => handleComparisonFileSelect(e, 1));
    fileInput2.addEventListener('change', (e) => handleComparisonFileSelect(e, 2));
    removeFile1.addEventListener('click', () => clearComparisonFile(1));
    removeFile2.addEventListener('click', () => clearComparisonFile(2));
    compareButton.addEventListener('click', performComparison);
    
    // Drag and drop para upload único
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);
    
    // Drag and drop para comparação
    uploadArea1.addEventListener('dragover', (e) => handleComparisonDragOver(e, 1));
    uploadArea1.addEventListener('dragleave', (e) => handleComparisonDragLeave(e, 1));
    uploadArea1.addEventListener('drop', (e) => handleComparisonDrop(e, 1));
    
    uploadArea2.addEventListener('dragover', (e) => handleComparisonDragOver(e, 2));
    uploadArea2.addEventListener('dragleave', (e) => handleComparisonDragLeave(e, 2));
    uploadArea2.addEventListener('drop', (e) => handleComparisonDrop(e, 2));
    
    // Controles (Filtros)
    if (chartType) chartType.addEventListener('change', filterTable); // Mudar tipo de gráfico re-renderiza com filtro
    if (searchInput) searchInput.addEventListener('input', filterTable);
    if (monthFilter) monthFilter.addEventListener('change', filterTable);
    
    // Controles de Comparação
    if (comparisonSearchInput) comparisonSearchInput.addEventListener('input', filterComparisonTable);
    if (comparisonFilter) comparisonFilter.addEventListener('change', filterComparisonTable);
}

// Funções de mudança de modo
function switchMode(mode) {
    currentMode = mode;
    
    singleMode.classList.toggle('active', mode === 'single');
    compareMode.classList.toggle('active', mode === 'comparison');
    
    singleUploadSection.style.display = mode === 'single' ? 'block' : 'none';
    comparisonSection.style.display = mode === 'comparison' ? 'block' : 'none';
    dataSection.style.display = 'none';
    comparisonResults.style.display = 'none';
    
    hideError();
    hideLoading();
}

// Funções de upload único
function handleFileSelect(event) {
    const file = event.target.files[0];
    if (file) processFile(file);
}

function handleDragOver(event) {
    event.preventDefault();
    uploadArea.classList.add('dragover');
}

function handleDragLeave(event) {
    event.preventDefault();
    uploadArea.classList.remove('dragover');
}

function handleDrop(event) {
    event.preventDefault();
    uploadArea.classList.remove('dragover');
    
    const files = event.dataTransfer.files;
    if (files.length > 0) {
        const file = files[0];
        if (file.type === 'application/json') {
            fileInput.files = files;
            processFile(file);
        } else {
            showError('Por favor, selecione um arquivo JSON válido.');
        }
    }
}

function processFile(file) {
    if (!file) return;
    
    if (file.type !== 'application/json') {
        showError('Por favor, selecione um arquivo JSON válido.');
        return;
    }
    
    fileName.textContent = file.name;
    fileSize.textContent = formatFileSize(file.size);
    fileInfo.style.display = 'flex';
    uploadArea.style.display = 'none';
    showLoading();
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            validateAndProcessData(data);
        } catch (error) {
            showError('Erro ao processar o arquivo JSON. Verifique se o formato está correto.');
            hideLoading();
        }
    };
    reader.readAsText(file);
}

function clearFile() {
    fileInput.value = '';
    fileInfo.style.display = 'none';
    uploadArea.style.display = 'block';
    dataSection.style.display = 'none';
    hideError();
    expenseData = [];
    // Limpar filtros ao remover arquivo
    searchInput.value = '';
    monthFilter.value = '';
}

// Funções de upload de comparação
function handleComparisonFileSelect(event, fileNumber) {
    const file = event.target.files[0];
    if (file) processComparisonFile(file, fileNumber);
}

function handleComparisonDragOver(event, fileNumber) {
    event.preventDefault();
    const uploadArea = fileNumber === 1 ? uploadArea1 : uploadArea2;
    uploadArea.classList.add('dragover');
}

function handleComparisonDragLeave(event, fileNumber) {
    event.preventDefault();
    const uploadArea = fileNumber === 1 ? uploadArea1 : uploadArea2;
    uploadArea.classList.remove('dragover');
}

function handleComparisonDrop(event, fileNumber) {
    event.preventDefault();
    const uploadArea = fileNumber === 1 ? uploadArea1 : uploadArea2;
    uploadArea.classList.remove('dragover');
    
    const files = event.dataTransfer.files;
    if (files.length > 0) {
        const file = files[0];
        if (file.type === 'application/json') {
            const fileInput = fileNumber === 1 ? fileInput1 : fileInput2;
            fileInput.files = files;
            processComparisonFile(file, fileNumber);
        } else {
            showError('Por favor, selecione um arquivo JSON válido.');
        }
    }
}

function processComparisonFile(file, fileNumber) {
    if (!file) return;
    if (file.type !== 'application/json') {
        showError('Por favor, selecione um arquivo JSON válido.');
        return;
    }
    
    const fileNameElement = fileNumber === 1 ? fileName1 : fileName2;
    const fileSizeElement = fileNumber === 1 ? fileSize1 : fileSize2;
    const fileInfoElement = fileNumber === 1 ? fileInfo1 : fileInfo2;
    const uploadAreaElement = fileNumber === 1 ? uploadArea1 : uploadArea2;
    
    fileNameElement.textContent = file.name;
    fileSizeElement.textContent = formatFileSize(file.size);
    fileInfoElement.style.display = 'flex';
    uploadAreaElement.style.display = 'none';
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            const processedData = validateAndProcessComparisonData(data, fileNumber);
            if (fileNumber === 1) comparisonData1 = processedData;
            else comparisonData2 = processedData;
            updateCompareButtonState();
        } catch (error) {
            showError(`Erro ao processar o arquivo ${fileNumber}. Verifique o formato.`);
        }
    };
    reader.readAsText(file);
}

function clearComparisonFile(fileNumber) {
    const fileInput = fileNumber === 1 ? fileInput1 : fileInput2;
    const fileInfo = fileNumber === 1 ? fileInfo1 : fileInfo2;
    const uploadArea = fileNumber === 1 ? uploadArea1 : uploadArea2;
    
    fileInput.value = '';
    fileInfo.style.display = 'none';
    uploadArea.style.display = 'block';
    
    if (fileNumber === 1) comparisonData1 = [];
    else comparisonData2 = [];
    
    updateCompareButtonState();
    comparisonResults.style.display = 'none';
    hideError();
}

function updateCompareButtonState() {
    compareButton.disabled = !(comparisonData1.length > 0 && comparisonData2.length > 0);
}

// Validação de dados
function validateAndProcessData(data) {
    try {
        expenseData = validateAndProcessComparisonData(data);
        hideLoading();
        hideError();
        displayData();
    } catch (error) {
        showError(error.message);
        hideLoading();
    }
}

// =================================================================
// FUNÇÃO PRINCIPAL DA CORREÇÃO (validateAndProcessComparisonData)
// =================================================================
function validateAndProcessComparisonData(data, fileNumber = null) {
    if (!Array.isArray(data)) throw new Error(`O arquivo JSON${fileNumber ? ` ${fileNumber}` : ''} deve ser um array.`);
    if (data.length === 0) throw new Error(`O arquivo JSON${fileNumber ? ` ${fileNumber}` : ''} está vazio.`);
    
    const processedData = [];
    const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    
    for (let i = 0; i < data.length; i++) {
        const item = data[i];
        if (!item.DATA) throw new Error(`Item ${i + 1}${fileNumber ? ` do arquivo ${fileNumber}` : ''} não tem o campo DATA.`);
        
        const date = new Date(item.DATA);
        if (isNaN(date.getTime())) throw new Error(`Data inválida no item ${i + 1}: ${item.DATA}`);
        
        const despesas = []; // Agora isso irá guardar "valores" em vez de "despesas"
        const ignoredFields = ['DATA', '-0,10426218432'];
        
        // Itera sobre todos os campos do item (mês)
        for (const [key, value] of Object.entries(item)) {
            if (ignoredFields.includes(key)) {
                continue; // Pula os campos ignorados (ex: DATA)
            }
            
            let numericValue;

            if (typeof value === 'number') {
                // O valor já é um número (ex: -100.50 ou 100.50)
                numericValue = value;
            } else if (typeof value === 'string') {
                // O valor é um texto (ex: "-1.234,56")
                // Tenta converter string para número
                const cleanedValue = value.replace(/\./g, '').replace(',', '.');
                numericValue = parseFloat(cleanedValue);
                
                if (isNaN(numericValue)) {
                    console.warn(`Valor inválido pulado: ${key} = ${value}`);
                    continue; 
                }
            } else {
                continue; 
            }

            // *** INÍCIO DA CORREÇÃO ***
            // Processa o valor numérico, seja ele original ou convertido
            if (numericValue !== 0) {
                const categoria = key.trim();
                
                // MUDANÇA CRÍTICA: Remove Math.abs()
                // Agora 'valor' pode ser positivo ou negativo
                const valor = numericValue; 
                
                despesas.push({
                    categoria: categoria,
                    valor: valor
                });
            }
            // *** FIM DA CORREÇÃO ***
        }

        if (despesas.length > 0) {
            processedData.push({ mes: monthNames[date.getMonth()], ano: date.getFullYear(), despesas: despesas });
        }
    }
    
    if (processedData.length === 0) throw new Error(`Nenhum dado válido encontrado no arquivo${fileNumber ? ` ${fileNumber}` : ''}.`);
    
    // Ordenar dados por data
    processedData.sort((a, b) => {
        if (a.ano !== b.ano) return a.ano - b.ano;
        return monthNames.indexOf(a.mes) - monthNames.indexOf(b.mes);
    });
    
    return processedData;
}

// Funções de comparação
function performComparison() {
    if (comparisonData1.length === 0 || comparisonData2.length === 0) {
        showError('Ambos os arquivos devem ser carregados para comparar.');
        return;
    }
    showLoading();
    
    try {
        const categories1 = aggregateByCategory(comparisonData1);
        const categories2 = aggregateByCategory(comparisonData2);
        const allCategories = new Set([...Object.keys(categories1), ...Object.keys(categories2)]);
        
        const comparisonResultsData = [];
        let total1 = 0, total2 = 0;
        
        allCategories.forEach(category => {
            const value1 = categories1[category] || 0;
            const value2 = categories2[category] || 0;
            const difference = value2 - value1;
            // A lógica de percentual precisa ser mais robusta para negativos
            let percentChange = 0;
            if (value1 !== 0) {
                percentChange = (difference / Math.abs(value1)) * 100;
            } else if (value2 !== 0) {
                percentChange = 100; // Alteração de 0 para um valor
            }
            
            let status = 'neutral';
            if (value1 === 0 && value2 !== 0) status = 'new';
            else if (value1 !== 0 && value2 === 0) status = 'removed';
            else if (difference > 0) status = 'increase';
            else if (difference < 0) status = 'decrease';
            
            comparisonResultsData.push({ categoria: category, valor1: value1, valor2: value2, diferenca: difference, percentual: percentChange, status: status });
            total1 += value1;
            total2 += value2;
        });
        
        comparisonResultsData.sort((a, b) => Math.abs(b.diferenca) - Math.abs(a.diferenca));
        displayComparisonResults(comparisonResultsData, total1, total2);
        hideLoading();
        hideError();
    } catch (error) {
        showError('Erro ao comparar: ' + error.message);
        hideLoading();
    }
}

function aggregateByCategory(data) {
    const categories = {};
    data.forEach(month => {
        month.despesas.forEach(despesa => {
            categories[despesa.categoria] = (categories[despesa.categoria] || 0) + despesa.valor;
        });
    });
    return categories;
}

// =================================================================
// FUNÇÃO ATUALIZADA (displayComparisonResults)
// =================================================================
function displayComparisonResults(results, total1, total2) {
    // --- Card: Diferença Total ---
    const totalDiff = total2 - total1;
    let totalChange = 0;
    if (total1 !== 0) {
        totalChange = (totalDiff / Math.abs(total1)) * 100;
    } else if (totalDiff !== 0) {
        totalChange = 100;
    }
    
    document.getElementById('totalDifference').textContent = formatCurrency(totalDiff);
    document.getElementById('totalChange').textContent = formatPercentage(totalChange, true);
    document.getElementById('totalChange').className = `summary-change ${getChangeClass(totalChange)}`;
    
    // --- Card: Diferença Média Mensal (MELHORIA) ---
    // Usamos os dados globais para obter a contagem de meses de cada arquivo
    const avg1 = comparisonData1.length > 0 ? total1 / comparisonData1.length : 0;
    const avg2 = comparisonData2.length > 0 ? total2 / comparisonData2.length : 0;
    const avgDiff = avg2 - avg1;
    
    let avgChange = 0;
    if (avg1 !== 0) {
        avgChange = (avgDiff / Math.abs(avg1)) * 100;
    } else if (avgDiff !== 0) {
        avgChange = 100;
    }
    
    document.getElementById('averageDifference').textContent = formatCurrency(avgDiff);
    document.getElementById('averageChange').textContent = formatPercentage(avgChange, true);
    document.getElementById('averageChange').className = `summary-change ${getChangeClass(avgChange)}`;

    // --- Card: Categorias Comparadas (MELHORIA) ---
    const totalCategories = results.length;
    const newCategories = results.filter(r => r.status === 'new').length;
    
    document.getElementById('categoriesCompared').textContent = totalCategories;
    document.getElementById('categoriesChange').textContent = `${newCategories} nova(s)`;
    document.getElementById('categoriesChange').className = `summary-change ${newCategories > 0 ? 'positive' : 'neutral'}`;
    
    // --- Restante da função (sem alteração) ---
    createComparisonCharts(results, total1, total2);
    populateComparisonTable(results);
    comparisonResults.style.display = 'block';
}


function createComparisonCharts(results, total1, total2) {
    createComparisonMonthlyChart(total1, total2);
    createComparisonCategoryChart(results);
}

function createComparisonMonthlyChart(total1, total2) {
    const ctx = document.getElementById('comparisonMonthlyChart').getContext('2d');
    if (comparisonMonthlyChart) comparisonMonthlyChart.destroy();
    comparisonMonthlyChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Arquivo 1 (Base)', 'Arquivo 2 (Comparação)'],
            datasets: [{ label: 'Valor Líquido Total', data: [total1, total2], backgroundColor: ['#2563eb', '#dc2626'] }]
        },
        options: { 
            responsive: true, 
            maintainAspectRatio: false,
            scales: {
                y: {
                    ticks: { callback: value => formatCurrency(value) }
                }
            }
        }
    });
}

function createComparisonCategoryChart(results) {
    const ctx = document.getElementById('comparisonCategoryChart').getContext('2d');
    if (comparisonCategoryChart) comparisonCategoryChart.destroy();
    
    const topDifferences = results.filter(r => r.diferenca !== 0).slice(0, 10);
    const labels = topDifferences.map(r => r.categoria.substring(0, 20) + (r.categoria.length > 20 ? '...' : ''));
    const data = topDifferences.map(r => r.diferenca);
    
    comparisonCategoryChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{ 
                label: 'Diferença', 
                data: data, 
                backgroundColor: data.map(v => v > 0 ? '#10b981' : '#dc2626') // Aumento é verde, Redução é vermelho
            }]
        },
        options: { 
            responsive: true, 
            maintainAspectRatio: false, 
            indexAxis: 'y',
            scales: {
                x: {
                    ticks: { callback: value => formatCurrency(value) }
                }
            }
        }
    });
}

function populateComparisonTable(results) {
    comparisonTableBody.innerHTML = '';
    results.forEach(row => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${row.categoria}</td>
            <td>${formatCurrency(row.valor1)}</td>
            <td>${formatCurrency(row.valor2)}</td>
            <td>${formatCurrency(row.diferenca)}</td>
            <td>${formatPercentage(row.percentual)}</td>
            <td><span class="status-badge status-${row.status}">${getStatusText(row.status)}</span></td>
        `;
        comparisonTableBody.appendChild(tr);
    });
}

// =================================================================
// FUNÇÃO ATUALIZADA (filterComparisonTable)
// =================================================================
function filterComparisonTable() {
    // Pega os valores atuais dos filtros
    const searchTerm = comparisonSearchInput.value.toLowerCase();
    const filterValue = comparisonFilter.value;
    
    // Pega todas as linhas <tr> do corpo da tabela
    const rows = comparisonTableBody.getElementsByTagName('tr');

    // Itera sobre cada linha da tabela
    for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        
        // Pega as células de Categoria (coluna 0) e Status (coluna 5)
        const categoryCell = row.getElementsByTagName('td')[0];
        const statusCell = row.getElementsByTagName('td')[5];
        
        // Se a linha não tiver as células, pula
        if (!categoryCell || !statusCell) continue;

        const categoryText = categoryCell.textContent.toLowerCase();
        const statusBadge = statusCell.querySelector('.status-badge');
        
        if (!statusBadge) continue;

        // 1. Verifica se a categoria corresponde ao termo de busca
        const categoryMatch = categoryText.includes(searchTerm);

        // 2. Verifica se o status corresponde ao filtro selecionado
        let statusMatch = false;
        if (filterValue === '') {
            // "Todas as categorias"
            statusMatch = true;
        } else if (filterValue === 'increase') {
            // "Apenas aumentos"
            statusMatch = statusBadge.classList.contains('status-increase');
        } else if (filterValue === 'decrease') {
            // "Apenas reduções"
            statusMatch = statusBadge.classList.contains('status-decrease');
        } else if (filterValue === 'new') {
            // "Novas categorias"
            statusMatch = statusBadge.classList.contains('status-new');
        }

        // 3. Mostra ou esconde a linha
        // A linha só é exibida se corresponder A AMBOS os filtros
        if (categoryMatch && statusMatch) {
            row.style.display = ''; // Mostra a linha
        } else {
            row.style.display = 'none'; // Esconde a linha
        }
    }
}


// =================================================================
// FUNÇÕES DE EXIBIÇÃO DE DADOS E FILTROS (Refatoradas)
// =================================================================

function displayData() {
    populateMonthFilter();
    updateDashboard(expenseData);
    dataSection.style.display = 'block';
}

function filterTable() {
    const filteredData = getFilteredExpenseData();
    updateDashboard(filteredData);
}

function getFilteredExpenseData() {
    const searchTerm = searchInput.value.toLowerCase();
    const selectedMonth = monthFilter.value;

    let data = expenseData.filter(month => {
        const monthYear = `${month.mes} ${month.ano}`;
        return !selectedMonth || monthYear === selectedMonth;
    });

    if (searchTerm) {
        data = data.map(month => {
            const monthMatch = month.mes.toLowerCase().includes(searchTerm) || month.ano.toString().includes(searchTerm);
            if (monthMatch) return month;

            const matchingDespesas = month.despesas.filter(despesa => 
                despesa.categoria.toLowerCase().includes(searchTerm)
            );
            
            if (matchingDespesas.length > 0) {
                return { ...month, despesas: matchingDespesas };
            }
            return null;
        }).filter(month => month !== null);
    }

    return data;
}

function updateDashboard(dataToUse) {
    calculateSummary(dataToUse);
    populateTable(dataToUse);
    createCharts(dataToUse);
    calculateAndDisplayAdvancedMetrics(dataToUse);
}


function calculateSummary(dataToUse) {
    const monthsCount = dataToUse.length;
    // O "Total" agora é a soma líquida (Receitas - Despesas + Resultados)
    const total = dataToUse.reduce((sum, month) => sum + month.despesas.reduce((s, d) => s + d.valor, 0), 0);
    const average = monthsCount > 0 ? total / monthsCount : 0;
    
    totalMonths.textContent = monthsCount;
    // O card "Despesa Total" agora mostrará o Valor Líquido.
    // O título HTML ainda diz "Despesa Total", mas o valor está correto.
    totalExpense.textContent = formatCurrency(total);
    averageExpense.textContent = formatCurrency(average);
}

function populateMonthFilter() {
    monthFilter.innerHTML = '<option value="">Todos os meses</option>';
    expenseData.forEach(month => {
        const option = document.createElement('option');
        option.value = `${month.mes} ${month.ano}`;
        option.textContent = `${month.mes} ${month.ano}`;
        monthFilter.appendChild(option);
    });
}

function createCharts(dataToUse) {
    createMonthlyChart(dataToUse);
    createCategoryChart(dataToUse);
}

function createMonthlyChart(dataToUse) {
    const ctx = document.getElementById('monthlyChart').getContext('2d');
    if (monthlyChart) monthlyChart.destroy();
    
    const labels = dataToUse.map(month => `${month.mes} ${month.ano}`);
    // Este gráfico agora soma todos os valores (Receitas, Despesas, etc.)
    // para obter o "Resultado Líquido" do mês (ou o que estiver filtrado).
    const data = dataToUse.map(month => 
        month.despesas.reduce((total, despesa) => total + despesa.valor, 0)
    );
    
    // Adiciona cores dinâmicas para o gráfico de barras
    const backgroundColors = data.map(val => val >= 0 ? 'rgba(37, 99, 235, 0.8)' : 'rgba(239, 68, 68, 0.8)');
    const borderColors = data.map(val => val >= 0 ? 'rgba(37, 99, 235, 1)' : 'rgba(239, 68, 68, 1)');

    monthlyChart = new Chart(ctx, {
        type: chartType.value,
        data: {
            labels,
            datasets: [{ 
                label: 'Valor Líquido Mensal', 
                data, 
                backgroundColor: chartType.value === 'bar' ? backgroundColors : 'rgba(37, 99, 235, 0.1)',
                borderColor: chartType.value === 'bar' ? borderColors : 'rgba(37, 99, 235, 1)',
                borderWidth: 1,
                fill: chartType.value === 'line'
            }]
        },
        options: { 
            responsive: true, 
            maintainAspectRatio: false,
            scales: {
                y: {
                    ticks: { callback: value => formatCurrency(value) }
                }
            }
        }
    });
}

// =================================================================
// GRÁFICO DE CATEGORIA CORRIGIDO (Doughnut -> Bar)
// =================================================================
function createCategoryChart(dataToUse) {
    const ctx = document.getElementById('categoryChart').getContext('2d');
    if (categoryChart) categoryChart.destroy();
    
    const categoryTotals = aggregateByCategory(dataToUse);
    
    const sortedCategories = Object.entries(categoryTotals)
        .sort(([, a], [, b]) => b - a); // Ordena do maior para o menor
        
    const labels = sortedCategories.map(([cat]) => cat.trim());
    const data = sortedCategories.map(([, val]) => val);
    
    // Cores dinâmicas: Positivo (verde), Negativo (vermelho)
    const colors = data.map(value => value >= 0 ? 'rgba(34, 197, 94, 0.7)' : 'rgba(244, 63, 94, 0.7)');

    categoryChart = new Chart(ctx, {
        type: 'bar', // MUDADO DE 'doughnut' PARA 'bar'
        data: {
            labels,
            datasets: [{ 
                label: 'Valor por Categoria',
                data, 
                backgroundColor: colors // Usa as cores dinâmicas
            }]
        },
        options: { 
            responsive: true, 
            maintainAspectRatio: false,
            indexAxis: 'y', // Coloca categorias no eixo Y (melhor leitura)
            plugins: {
                legend: {
                    display: false // Legenda não é necessária
                }
            },
            scales: {
                x: { // Eixo X agora representa os valores
                    ticks: {
                        callback: value => formatCurrency(value)
                    }
                }
            }
        }
    });
}

// *** FUNÇÕES DO DASHBOARD AVANÇADO (Agora aceitam 'dataToUse') ***
function calculateAndDisplayAdvancedMetrics(dataToUse) {
    // A "Volatilidade" e "Crescimento" agora se referem ao VALOR LÍQUIDO,
    // o que é uma métrica de DRE muito mais útil!
    const monthlyTotals = dataToUse.map(month => month.despesas.reduce((sum, d) => sum + d.valor, 0));

    // Crescimento Mensal (MoM)
    let momGrowth = 0;
    if (monthlyTotals.length >= 2) {
        const lastMonth = monthlyTotals[monthlyTotals.length - 1];
        const prevMonth = monthlyTotals[monthlyTotals.length - 2];
        // Cálculo de % de crescimento ajustado para negativos
        if (prevMonth !== 0) {
            momGrowth = ((lastMonth - prevMonth) / Math.abs(prevMonth)) * 100;
        } else if (lastMonth !== 0) {
            momGrowth = 100;
        }
    }
    document.getElementById('monthlyGrowth').textContent = formatPercentage(momGrowth, true);
    document.getElementById('monthlyGrowth').style.color = momGrowth >= 0 ? '#16a34a' : '#ef4444';

    // Maior Categoria
    const categoryTotals = aggregateByCategory(dataToUse);
    const topCategory = Object.entries(categoryTotals).sort(([,a], [,b]) => b - a)[0];
    
    if (topCategory) {
        document.getElementById('topCategory').textContent = topCategory[0].trim();
    } else {
        document.getElementById('topCategory').textContent = 'N/A';
    }

    // Volatilidade (Desvio Padrão)
    let volatility = 0;
    if (monthlyTotals.length > 1) {
        const mean = monthlyTotals.reduce((a, b) => a + b, 0) / monthlyTotals.length;
        const variance = monthlyTotals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / monthlyTotals.length;
        volatility = Math.sqrt(variance);
    }
    document.getElementById('expenseVolatility').textContent = formatCurrency(volatility);

    // Gráfico de Crescimento Mensal
    createMonthlyGrowthChart(monthlyTotals, dataToUse);

    // Gráfico Comparativo Anual
    createYearlyComparisonChart(dataToUse);
}


function createMonthlyGrowthChart(monthlyTotals, dataToUse) {
    const ctx = document.getElementById('monthlyGrowthChart').getContext('2d');
    if (monthlyGrowthChart) monthlyGrowthChart.destroy();

    const growthData = [];
    for (let i = 1; i < monthlyTotals.length; i++) {
        let growth = 0;
        if (monthlyTotals[i-1] !== 0) {
            growth = ((monthlyTotals[i] - monthlyTotals[i-1]) / Math.abs(monthlyTotals[i-1])) * 100;
        } else if (monthlyTotals[i] !== 0) {
            growth = 100;
        }
        growthData.push(growth);
    }
    const labels = dataToUse.slice(1).map(d => `${d.mes.substring(0,3)}/${d.ano.toString().slice(2)}`);

    monthlyGrowthChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: '% Crescimento',
                data: growthData,
                backgroundColor: growthData.map(g => g >= 0 ? 'rgba(34, 197, 94, 0.7)' : 'rgba(244, 63, 94, 0.7)'),
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: { y: { ticks: { callback: value => `${value}%` } } }
        }
    });
}

function createYearlyComparisonChart(dataToUse) {
    const ctx = document.getElementById('yearlyComparisonChart').getContext('2d');
    if (yearlyComparisonChart) yearlyComparisonChart.destroy();
    
    const dataByYear = {};
    const allCategories = new Set();
    
    dataToUse.forEach(month => {
        month.despesas.forEach(despesa => {
            allCategories.add(despesa.categoria.trim());
        });

        if (!dataByYear[month.ano]) {
            dataByYear[month.ano] = {};
        }
        const monthIndex = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'].indexOf(month.mes);
        
        month.despesas.forEach(despesa => {
            const cat = despesa.categoria.trim();
            if (!dataByYear[month.ano][cat]) {
                dataByYear[month.ano][cat] = Array(12).fill(null);
            }
            dataByYear[month.ano][cat][monthIndex] = despesa.valor;
        });
    });

    // Esta lógica agora cria um gráfico de linhas para *cada categoria* (Receita, Despesa, Resultado)
    // Isso é muito mais poderoso
    const categories = Array.from(allCategories);
    const colors = generateColors(categories.length);
    const datasets = [];

    categories.forEach((cat, index) => {
        for (const year in dataByYear) {
            if (dataByYear[year][cat]) {
                datasets.push({
                    label: `${cat} (${year})`,
                    data: dataByYear[year][cat],
                    borderColor: colors[index],
                    backgroundColor: colors[index] + '33',
                    tension: 0.1,
                    spanGaps: true
                });
            }
        }
    });
    
    yearlyComparisonChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
            datasets
        },
        options: { 
            responsive: true, 
            maintainAspectRatio: false,
            scales: {
                y: {
                    ticks: { callback: value => formatCurrency(value) }
                }
            }
        }
    });
}

function populateTable(dataToUse) {
    const tableData = [];
    dataToUse.forEach(month => {
        month.despesas.forEach(despesa => {
            tableData.push({ mes: month.mes, ano: month.ano, categoria: despesa.categoria, valor: despesa.valor });
        });
    });
    
    // Ordenar pela coluna de valor (absoluto)
    tableData.sort((a, b) => Math.abs(b.valor) - Math.abs(a.valor));
    
    renderTable(tableData);
}

function renderTable(data) {
    tableBody.innerHTML = '';
    data.forEach(row => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${row.mes}</td>
            <td>${row.ano}</td>
            <td>${row.categoria.trim()}</td>
            <td style="color: ${row.valor >= 0 ? 'inherit' : '#ef4444'}">${formatCurrency(row.valor)}</td>
        `;
        tableBody.appendChild(tr);
    });
}


// Funções utilitárias
function formatCurrency(value) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

function formatPercentage(value, addSign = false) {
    const sign = addSign && value > 0 ? '+' : '';
    return sign + new Intl.NumberFormat('pt-BR', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value / 100);
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function generateColors(count) {
    const colors = ['#2563eb', '#dc2626', '#16a34a', '#ca8a04', '#9333ea', '#c2410c', '#0891b2', '#be123c'];
    const result = [];
    for (let i = 0; i < count; i++) {
        result.push(colors[i % colors.length]);
    }
    return result;
}

function getChangeClass(value) {
    if (value > 0.01) return 'positive';
    if (value < -0.01) return 'negative';
    return 'neutral';
}

function getStatusText(status) {
    switch (status) {
        case 'increase': return 'Aumento';
        case 'decrease': return 'Redução';
        case 'new': return 'Nova';
        case 'removed': return 'Removida';
        default: return 'Inalterada';
    }
}

function showLoading() {
    loading.style.display = 'block';
    dataSection.style.display = 'none';
    comparisonResults.style.display = 'none';
}

function hideLoading() {
    loading.style.display = 'none';
}

function showError(message) {
    errorText.textContent = message;
    errorMessage.style.display = 'block';
}

function hideError() {
    errorMessage.style.display = 'none';
}