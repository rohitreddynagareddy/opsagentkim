/**
 * Metrics Dashboard for OpsPilot
 * Handles performance charts and analytics visualization
 */

class MetricsManager {
    constructor() {
        this.charts = {};
        this.metricsData = {};
        this.updateInterval = null;
        
        this.initializeElements();
    }
    
    initializeElements() {
        this.successRateChart = document.getElementById('successRateChart');
        this.executionTimeChart = document.getElementById('executionTimeChart');
    }
    
    initialize() {
        this.loadMetricsData();
        this.initializeCharts();
        this.startRealTimeUpdates();
    }
    
    loadMetricsData() {
        // Generate mock metrics data
        this.metricsData = this.generateMockMetrics();
    }
    
    generateMockMetrics() {
        const now = new Date();
        const dataPoints = 24; // Last 24 hours
        
        const successRateData = [];
        const executionTimeData = [];
        const operationCountData = [];
        
        for (let i = dataPoints - 1; i >= 0; i--) {
            const timestamp = new Date(now.getTime() - (i * 60 * 60 * 1000));
            
            // Success rate (95-99%)
            const successRate = 95 + Math.random() * 4;
            
            // Execution time (1-5 minutes)
            const executionTime = 1 + Math.random() * 4;
            
            // Operation count (varies by hour)
            const baseOperations = 50;
            const hourVariation = Math.sin((24 - i) * Math.PI / 12) * 30;
            const operationCount = Math.floor(baseOperations + hourVariation + Math.random() * 20);
            
            successRateData.push({
                timestamp: timestamp.toISOString(),
                value: successRate
            });
            
            executionTimeData.push({
                timestamp: timestamp.toISOString(),
                value: executionTime
            });
            
            operationCountData.push({
                timestamp: timestamp.toISOString(),
                value: operationCount
            });
        }
        
        return {
            successRate: successRateData,
            executionTime: executionTimeData,
            operationCount: operationCountData,
            summary: {
                totalOperations: operationCountData.reduce((sum, item) => sum + item.value, 0),
                avgSuccessRate: successRateData.reduce((sum, item) => sum + item.value, 0) / successRateData.length,
                avgExecutionTime: executionTimeData.reduce((sum, item) => sum + item.value, 0) / executionTimeData.length,
                totalErrors: operationCountData.reduce((sum, item) => sum + Math.floor(item.value * (100 - 97) / 100), 0)
            }
        };
    }
    
    initializeCharts() {
        this.initializeSuccessRateChart();
        this.initializeExecutionTimeChart();
        this.updateMetricsSummary();
    }
    
    initializeSuccessRateChart() {
        if (!this.successRateChart) return;
        
        const chart = echarts.init(this.successRateChart);
        
        const option = {
            backgroundColor: 'transparent',
            tooltip: {
                trigger: 'axis',
                backgroundColor: '#1f2937',
                borderColor: '#374151',
                textStyle: {
                    color: '#f9fafb'
                }
            },
            grid: {
                left: '3%',
                right: '4%',
                bottom: '3%',
                containLabel: true
            },
            xAxis: {
                type: 'category',
                boundaryGap: false,
                data: this.metricsData.successRate.map(item => {
                    const date = new Date(item.timestamp);
                    return date.getHours() + ':00';
                }),
                axisLine: {
                    lineStyle: {
                        color: '#374151'
                    }
                },
                axisLabel: {
                    color: '#9ca3af'
                }
            },
            yAxis: {
                type: 'value',
                min: 90,
                max: 100,
                axisLine: {
                    lineStyle: {
                        color: '#374151'
                    }
                },
                axisLabel: {
                    color: '#9ca3af',
                    formatter: '{value}%'
                },
                splitLine: {
                    lineStyle: {
                        color: '#374151'
                    }
                }
            },
            series: [
                {
                    name: 'Success Rate',
                    type: 'line',
                    smooth: true,
                    symbol: 'circle',
                    symbolSize: 6,
                    lineStyle: {
                        color: '#10b981',
                        width: 3
                    },
                    itemStyle: {
                        color: '#10b981'
                    },
                    areaStyle: {
                        color: {
                            type: 'linear',
                            x: 0,
                            y: 0,
                            x2: 0,
                            y2: 1,
                            colorStops: [
                                { offset: 0, color: 'rgba(16, 185, 129, 0.3)' },
                                { offset: 1, color: 'rgba(16, 185, 129, 0.05)' }
                            ]
                        }
                    },
                    data: this.metricsData.successRate.map(item => item.value.toFixed(2))
                }
            ]
        };
        
        chart.setOption(option);
        this.charts.successRate = chart;
        
        // Handle resize
        window.addEventListener('resize', () => {
            chart.resize();
        });
    }
    
    initializeExecutionTimeChart() {
        if (!this.executionTimeChart) return;
        
        const chart = echarts.init(this.executionTimeChart);
        
        // Create execution time distribution data
        const executionTimeRanges = [
            { range: '0-30s', count: 45 },
            { range: '30s-1m', count: 78 },
            { range: '1-2m', count: 123 },
            { range: '2-5m', count: 89 },
            { range: '5-10m', count: 34 },
            { range: '10m+', count: 12 }
        ];
        
        const option = {
            backgroundColor: 'transparent',
            tooltip: {
                trigger: 'axis',
                backgroundColor: '#1f2937',
                borderColor: '#374151',
                textStyle: {
                    color: '#f9fafb'
                },
                formatter: function(params) {
                    return `${params[0].name}<br/>Operations: ${params[0].value}`;
                }
            },
            grid: {
                left: '3%',
                right: '4%',
                bottom: '3%',
                containLabel: true
            },
            xAxis: {
                type: 'category',
                data: executionTimeRanges.map(item => item.range),
                axisLine: {
                    lineStyle: {
                        color: '#374151'
                    }
                },
                axisLabel: {
                    color: '#9ca3af',
                    rotate: 45
                }
            },
            yAxis: {
                type: 'value',
                axisLine: {
                    lineStyle: {
                        color: '#374151'
                    }
                },
                axisLabel: {
                    color: '#9ca3af'
                },
                splitLine: {
                    lineStyle: {
                        color: '#374151'
                    }
                }
            },
            series: [
                {
                    name: 'Operations',
                    type: 'bar',
                    data: executionTimeRanges.map(item => item.count),
                    itemStyle: {
                        color: {
                            type: 'linear',
                            x: 0,
                            y: 0,
                            x2: 0,
                            y2: 1,
                            colorStops: [
                                { offset: 0, color: '#3b82f6' },
                                { offset: 1, color: '#1e40af' }
                            ]
                        },
                        borderRadius: [4, 4, 0, 0]
                    },
                    emphasis: {
                        itemStyle: {
                            color: '#60a5fa'
                        }
                    }
                }
            ]
        };
        
        chart.setOption(option);
        this.charts.executionTime = chart;
        
        // Handle resize
        window.addEventListener('resize', () => {
            chart.resize();
        });
    }
    
    updateMetricsSummary() {
        // Update key metrics in the UI
        const summary = this.metricsData.summary;
        
        // Update total operations
        const totalOpsElement = document.querySelector('[data-metric="total-operations"]');
        if (totalOpsElement) {
            totalOpsElement.textContent = summary.totalOperations.toLocaleString();
        }
        
        // Update success rate
        const successRateElement = document.querySelector('[data-metric="success-rate"]');
        if (successRateElement) {
            successRateElement.textContent = summary.avgSuccessRate.toFixed(1) + '%';
        }
        
        // Update average execution time
        const avgTimeElement = document.querySelector('[data-metric="avg-execution-time"]');
        if (avgTimeElement) {
            avgTimeElement.textContent = summary.avgExecutionTime.toFixed(1) + 'm';
        }
        
        // Update error count
        const errorCountElement = document.querySelector('[data-metric="error-count"]');
        if (errorCountElement) {
            errorCountElement.textContent = summary.totalErrors.toLocaleString();
        }
    }
    
    startRealTimeUpdates() {
        // Update metrics every 30 seconds
        this.updateInterval = setInterval(() => {
            this.updateMetrics();
        }, 30000);
        
        // Initial update
        this.updateMetrics();
    }
    
    updateMetrics() {
        // Simulate real-time data updates
        const latestData = this.generateLatestDataPoint();
        
        // Update success rate chart
        if (this.charts.successRate) {
            const successOption = this.charts.successRate.getOption();
            const newDataPoint = latestData.successRate.toFixed(2);
            
            // Shift data and add new point
            successOption.series[0].data.shift();
            successOption.series[0].data.push(newDataPoint);
            
            // Update x-axis labels
            const newTime = new Date().getHours() + ':' + String(new Date().getMinutes()).padStart(2, '0');
            successOption.xAxis[0].data.shift();
            successOption.xAxis[0].data.push(newTime);
            
            this.charts.successRate.setOption(successOption);
        }
        
        // Update metrics data
        this.metricsData.successRate.shift();
        this.metricsData.successRate.push({
            timestamp: new Date().toISOString(),
            value: latestData.successRate
        });
        
        this.metricsData.executionTime.shift();
        this.metricsData.executionTime.push({
            timestamp: new Date().toISOString(),
            value: latestData.executionTime
        });
        
        this.metricsData.operationCount.shift();
        this.metricsData.operationCount.push({
            timestamp: new Date().toISOString(),
            value: latestData.operationCount
        });
        
        // Update summary
        this.metricsData.summary = {
            totalOperations: this.metricsData.operationCount.reduce((sum, item) => sum + item.value, 0),
            avgSuccessRate: this.metricsData.successRate.reduce((sum, item) => sum + item.value, 0) / this.metricsData.successRate.length,
            avgExecutionTime: this.metricsData.executionTime.reduce((sum, item) => sum + item.value, 0) / this.metricsData.executionTime.length,
            totalErrors: this.metricsData.operationCount.reduce((sum, item) => sum + Math.floor(item.value * (100 - 97) / 100), 0)
        };
        
        // Update UI
        this.updateMetricsSummary();
    }
    
    generateLatestDataPoint() {
        // Generate realistic latest data point
        const baseSuccessRate = 97;
        const successRateVariation = (Math.random() - 0.5) * 2; // ±1%
        
        const baseExecutionTime = 2.4;
        const executionTimeVariation = (Math.random() - 0.5) * 0.5; // ±0.25m
        
        const baseOperations = 50;
        const operationVariation = Math.random() * 20; // 0-20 operations
        
        return {
            successRate: Math.max(90, Math.min(100, baseSuccessRate + successRateVariation)),
            executionTime: Math.max(0.5, baseExecutionTime + executionTimeVariation),
            operationCount: Math.floor(baseOperations + operationVariation)
        };
    }
    
    // Public API methods
    getMetricsSummary() {
        return this.metricsData.summary;
    }
    
    getSuccessRateData() {
        return this.metricsData.successRate;
    }
    
    getExecutionTimeData() {
        return this.metricsData.executionTime;
    }
    
    getOperationCountData() {
        return this.metricsData.operationCount;
    }
    
    exportMetrics(format = 'json') {
        const data = {
            timestamp: new Date().toISOString(),
            summary: this.metricsData.summary,
            successRate: this.metricsData.successRate,
            executionTime: this.metricsData.executionTime,
            operationCount: this.metricsData.operationCount
        };
        
        if (format === 'json') {
            return JSON.stringify(data, null, 2);
        } else if (format === 'csv') {
            return this.convertToCSV(data);
        }
        
        return data;
    }
    
    convertToCSV(data) {
        // Convert metrics data to CSV format
        const headers = ['timestamp', 'success_rate', 'execution_time', 'operation_count'];
        const rows = [];
        
        for (let i = 0; i < data.successRate.length; i++) {
            rows.push([
                data.successRate[i].timestamp,
                data.successRate[i].value,
                data.executionTime[i].value,
                data.operationCount[i].value
            ]);
        }
        
        return [headers, ...rows].map(row => row.join(',')).join('\n');
    }
    
    showDetailedView(metricType) {
        // Show detailed view for specific metric
        const modal = this.createDetailedViewModal(metricType);
        document.body.appendChild(modal);
        
        // Animate in
        anime({
            targets: modal,
            opacity: [0, 1],
            duration: 300,
            easing: 'easeOutQuart'
        });
    }
    
    createDetailedViewModal(metricType) {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
        
        modal.innerHTML = `
            <div class="bg-gray-900 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                <div class="p-6 border-b border-gray-700">
                    <div class="flex items-center justify-between">
                        <h3 class="text-lg font-semibold">${metricType} - Detailed View</h3>
                        <button class="close-modal text-gray-400 hover:text-white">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                            </svg>
                        </button>
                    </div>
                </div>
                <div class="p-6">
                    <div id="detailedChart" class="h-96"></div>
                    <div class="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div class="bg-gray-800 rounded-lg p-4">
                            <h4 class="font-medium mb-2">Current Value</h4>
                            <p class="text-2xl font-bold text-blue-400" id="currentValue">-</p>
                        </div>
                        <div class="bg-gray-800 rounded-lg p-4">
                            <h4 class="font-medium mb-2">24h Average</h4>
                            <p class="text-2xl font-bold text-green-400" id="averageValue">-</p>
                        </div>
                        <div class="bg-gray-800 rounded-lg p-4">
                            <h4 class="font-medium mb-2">Trend</h4>
                            <p class="text-2xl font-bold text-yellow-400" id="trendValue">-</p>
                        </div>
                    </div>
                </div>
                <div class="p-6 border-t border-gray-700">
                    <div class="flex space-x-3">
                        <button class="export-csv bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors">
                            Export CSV
                        </button>
                        <button class="close-modal bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-lg transition-colors">
                            Close
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        // Initialize detailed chart
        setTimeout(() => {
            this.initializeDetailedChart(metricType, modal);
        }, 100);
        
        // Add event listeners
        const closeButtons = modal.querySelectorAll('.close-modal');
        closeButtons.forEach(button => {
            button.addEventListener('click', () => {
                anime({
                    targets: modal,
                    opacity: [1, 0],
                    duration: 300,
                    easing: 'easeInQuart',
                    complete: () => modal.remove()
                });
            });
        });
        
        const exportButton = modal.querySelector('.export-csv');
        exportButton.addEventListener('click', () => {
            const csv = this.exportMetrics('csv');
            this.downloadCSV(csv, `${metricType}_metrics.csv`);
        });
        
        // Close on backdrop click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.querySelector('.close-modal').click();
            }
        });
        
        return modal;
    }
    
    initializeDetailedChart(metricType, modal) {
        const chartContainer = modal.querySelector('#detailedChart');
        if (!chartContainer) return;
        
        const chart = echarts.init(chartContainer);
        let data, option;
        
        switch (metricType) {
            case 'Success Rate':
                data = this.metricsData.successRate;
                option = this.createDetailedSuccessRateOption(data);
                break;
            case 'Execution Time':
                data = this.metricsData.executionTime;
                option = this.createDetailedExecutionTimeOption(data);
                break;
            default:
                return;
        }
        
        chart.setOption(option);
        
        // Update summary stats
        this.updateDetailedStats(metricType, data, modal);
    }
    
    createDetailedSuccessRateOption(data) {
        return {
            backgroundColor: 'transparent',
            tooltip: {
                trigger: 'axis',
                backgroundColor: '#1f2937',
                borderColor: '#374151',
                textStyle: { color: '#f9fafb' }
            },
            grid: {
                left: '3%',
                right: '4%',
                bottom: '3%',
                containLabel: true
            },
            xAxis: {
                type: 'category',
                data: data.map(item => {
                    const date = new Date(item.timestamp);
                    return date.getHours() + ':' + String(date.getMinutes()).padStart(2, '0');
                }),
                axisLine: { lineStyle: { color: '#374151' } },
                axisLabel: { color: '#9ca3af' }
            },
            yAxis: {
                type: 'value',
                min: 90,
                max: 100,
                axisLine: { lineStyle: { color: '#374151' } },
                axisLabel: { color: '#9ca3af', formatter: '{value}%' },
                splitLine: { lineStyle: { color: '#374151' } }
            },
            series: [{
                name: 'Success Rate',
                type: 'line',
                smooth: true,
                symbol: 'circle',
                symbolSize: 8,
                lineStyle: { color: '#10b981', width: 3 },
                itemStyle: { color: '#10b981' },
                areaStyle: {
                    color: {
                        type: 'linear',
                        x: 0, y: 0, x2: 0, y2: 1,
                        colorStops: [
                            { offset: 0, color: 'rgba(16, 185, 129, 0.3)' },
                            { offset: 1, color: 'rgba(16, 185, 129, 0.05)' }
                        ]
                    }
                },
                data: data.map(item => item.value.toFixed(2))
            }]
        };
    }
    
    createDetailedExecutionTimeOption(data) {
        return {
            backgroundColor: 'transparent',
            tooltip: {
                trigger: 'axis',
                backgroundColor: '#1f2937',
                borderColor: '#374151',
                textStyle: { color: '#f9fafb' }
            },
            grid: {
                left: '3%',
                right: '4%',
                bottom: '3%',
                containLabel: true
            },
            xAxis: {
                type: 'category',
                data: data.map(item => {
                    const date = new Date(item.timestamp);
                    return date.getHours() + ':' + String(date.getMinutes()).padStart(2, '0');
                }),
                axisLine: { lineStyle: { color: '#374151' } },
                axisLabel: { color: '#9ca3af' }
            },
            yAxis: {
                type: 'value',
                axisLine: { lineStyle: { color: '#374151' } },
                axisLabel: { color: '#9ca3af', formatter: '{value}m' },
                splitLine: { lineStyle: { color: '#374151' } }
            },
            series: [{
                name: 'Execution Time',
                type: 'bar',
                data: data.map(item => item.value.toFixed(2)),
                itemStyle: {
                    color: {
                        type: 'linear',
                        x: 0, y: 0, x2: 0, y2: 1,
                        colorStops: [
                            { offset: 0, color: '#3b82f6' },
                            { offset: 1, color: '#1e40af' }
                        ]
                    },
                    borderRadius: [4, 4, 0, 0]
                }
            }]
        };
    }
    
    updateDetailedStats(metricType, data, modal) {
        const currentValue = data[data.length - 1].value;
        const average = data.reduce((sum, item) => sum + item.value, 0) / data.length;
        const trend = currentValue > average ? '↗' : currentValue < average ? '↘' : '→';
        
        modal.querySelector('#currentValue').textContent = 
            metricType === 'Success Rate' ? 
            currentValue.toFixed(2) + '%' : 
            currentValue.toFixed(2) + 'm';
        
        modal.querySelector('#averageValue').textContent = 
            metricType === 'Success Rate' ? 
            average.toFixed(2) + '%' : 
            average.toFixed(2) + 'm';
        
        modal.querySelector('#trendValue').textContent = trend;
    }
    
    downloadCSV(csv, filename) {
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        window.URL.revokeObjectURL(url);
    }
    
    destroy() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
        }
        
        Object.values(this.charts).forEach(chart => {
            if (chart && chart.dispose) {
                chart.dispose();
            }
        });
    }
}

// Initialize metrics manager
const metricsManager = new MetricsManager();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    metricsManager.initialize();
});

// Export for global access
window.MetricsManager = metricsManager;