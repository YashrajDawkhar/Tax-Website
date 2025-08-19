document.addEventListener('DOMContentLoaded', () => {
    const themeToggleBtn = document.getElementById('theme-toggle');
    const darkIcon = document.getElementById('theme-toggle-dark-icon');
    const lightIcon = document.getElementById('theme-toggle-light-icon');

    // Check for saved theme in localStorage or use system preference
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === 'dark' || (savedTheme === null && prefersDark)) {
        document.documentElement.classList.add('dark');
        darkIcon.classList.remove('hidden');
        lightIcon.classList.add('hidden');
    } else {
        document.documentElement.classList.remove('dark');
        darkIcon.classList.add('hidden');
        lightIcon.classList.remove('hidden');
    }

    // Add event listener for the theme toggle button
    themeToggleBtn.addEventListener('click', () => {
        const isDark = document.documentElement.classList.toggle('dark');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        if(isDark) {
            darkIcon.classList.remove('hidden');
            lightIcon.classList.add('hidden');
        }
        else {
            darkIcon.classList.add('hidden');
            lightIcon.classList.remove('hidden');
        }
    });

    // Utility functions
    const formatINR = (num) => `₹${Number(num || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const formatNumber = (num) => {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    };

    const parseFormattedNumber = (str) => {
        return parseFloat(str.replace(/,/g, ''));
    };

    function showToast(message) {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toastMessage');
        if (!toast || !toastMessage) return;

        toastMessage.textContent = message;
        toast.classList.remove('hidden');
        toast.style.transform = 'translateY(20px)';
        toast.style.opacity = '0';

        requestAnimationFrame(() => {
            toast.style.transform = 'translateY(0)';
            toast.style.opacity = '1';
        });

        setTimeout(() => {
            toast.style.transform = 'translateY(20px)';
            toast.style.opacity = '0';
            setTimeout(() => toast.classList.add('hidden'), 300);
        }, 3000);
    }

    function updateIncomeHelper() {
        const incomeInput = document.getElementById('income');
        const helper = document.getElementById('incomeHelper');
        const errorDiv = document.getElementById('incomeError');

        if (!incomeInput || !helper) return;

        const value = parseFormattedNumber(incomeInput.value);

        if (incomeInput.value && (isNaN(value) || value < 0)) {
            helper.textContent = 'Please enter a valid amount';
            helper.className = 'mt-2 text-xs sm:text-sm text-red-600 min-h-[20px] transition-all duration-200 mobile-text-adjust';
            errorDiv?.classList.remove('hidden');
            incomeInput.classList.add('border-red-300', 'focus:border-red-500');
            incomeInput.classList.remove('border-slate-200', 'focus:border-blue-500');
        } else if (value && value >= 0) {
            helper.textContent = `Annual income: ${formatINR(value)}`;
            helper.className = 'mt-2 text-xs sm:text-sm text-green-600 min-h-[20px] transition-all duration-200 mobile-text-adjust';
            errorDiv?.classList.add('hidden');
            incomeInput.classList.remove('border-red-300', 'focus:border-red-500');
            incomeInput.classList.add('border-slate-200', 'focus:border-blue-500');
        } else {
            helper.textContent = 'Enter your total annual income to calculate tax';
            helper.className = 'mt-2 text-xs sm:text-sm text-slate-600 min-h-[20px] transition-all duration-200 mobile-text-adjust';
            errorDiv?.classList.add('hidden');
            incomeInput.classList.remove('border-red-300', 'focus:border-red-500');
            incomeInput.classList.add('border-slate-200', 'focus:border-blue-500');
        }
    }

    // Format input as user types
    function formatIncomeInput() {
        const incomeInput = document.getElementById('income');
        if (!incomeInput) return;

        const cursorPosition = incomeInput.selectionStart;
        const value = incomeInput.value.replace(/,/g, '');

        if (value && !isNaN(value)) {
            const formattedValue = formatNumber(value);
            incomeInput.value = formattedValue;

            // Restore cursor position accounting for added commas
            const commasAdded = formattedValue.length - value.length;
            incomeInput.setSelectionRange(cursorPosition + commasAdded, cursorPosition + commasAdded);
        }
    }

    // Format standard deduction input
    function formatStdDedInput() {
        const stdDedInput = document.getElementById('customStdDed');
        if (!stdDedInput || stdDedInput.disabled) return;

        const value = stdDedInput.value.replace(/,/g, '');
        if (value && !isNaN(value)) {
            stdDedInput.value = formatNumber(value);
        }
    }

    function setFromQueryParams() {
        const params = new URLSearchParams(window.location.search);
        const income = params.get('income');
        const useCustom = params.get('useCustom');
        const stdDed = params.get('stdDed');

        if (income) {
            const incomeEl = document.getElementById('income');
            if (incomeEl) incomeEl.value = formatNumber(income);
        }
        if (useCustom === '1') {
            const toggle = document.getElementById('customStdDedToggle');
            if (toggle) {
                toggle.checked = true;
                const input = document.getElementById('customStdDed');
                if (input) input.disabled = false;
            }
        }
        if (stdDed) {
            const input = document.getElementById('customStdDed');
            if (input) input.value = formatNumber(stdDed);
        }
        updateIncomeHelper();
    }

    function updateQueryParams(income, useCustom, stdDed) {
        const params = new URLSearchParams();
        if (!isNaN(income) && income !== null) params.set('income', String(income));
        if (useCustom) params.set('useCustom', '1');
        if (useCustom && !isNaN(stdDed)) params.set('stdDed', String(stdDed));
        const newUrl = `${location.pathname}?${params.toString()}`;
        history.replaceState(null, '', newUrl);
    }

    function showLoading() {
        const btn = document.getElementById('calcBtn');
        const text = btn.querySelector('.loading-text');
        if (btn && text) {
            btn.disabled = true;
            btn.classList.add('opacity-75', 'cursor-not-allowed');
            text.textContent = 'Calculating';
            text.classList.add('loading-dots');
        }
    }

    function hideLoading() {
        const btn = document.getElementById('calcBtn');
        const text = btn.querySelector('.loading-text');
        if (btn && text) {
            btn.disabled = false;
            btn.classList.remove('opacity-75', 'cursor-not-allowed');
            text.textContent = 'Calculate Tax';
            text.classList.remove('loading-dots');
        }
    }

    function calculateTax() {
        showLoading();

        // Add a small delay to show loading state
        setTimeout(() => {
            performCalculation();
            hideLoading();
        }, 500);
    }

    function performCalculation() {
        let income = parseFormattedNumber(document.getElementById('income').value);

        if (isNaN(income) || income < 0) {
            document.getElementById('result').innerHTML = `
                <div class="text-center py-6 sm:py-8">
                    <div class="text-red-500 text-base sm:text-lg font-semibold mobile-text-adjust">Please enter a valid income amount</div>
                    <p class="text-slate-600 mt-2 text-sm sm:text-base mobile-text-adjust">Income should be a positive number</p>
                </div>
            `;
            return;
        }

        let standardDeduction = 75000;
        const useCustomStdDed = document.getElementById('customStdDedToggle')?.checked;
        if (useCustomStdDed) {
            const customStdDed = parseFormattedNumber(document.getElementById('customStdDed').value);
            if (isNaN(customStdDed) || customStdDed < 0) {
                document.getElementById('result').innerHTML = `
                    <div class="text-center py-6 sm:py-8">
                        <div class="text-red-500 text-base sm:text-lg font-semibold mobile-text-adjust">Please enter a valid standard deduction amount</div>
                        <p class="text-slate-600 mt-2 text-sm sm:text-base mobile-text-adjust">Standard deduction should be a positive number</p>
                    </div>
                `;
                return;
            }
            standardDeduction = customStdDed;
        }

        let taxableIncome = Math.max(0, income - standardDeduction);

        // Tax brackets for FY 2025-26 (New Regime)
        const brackets = [
            { from: 0, to: 400000, rate: 0.00 },
            { from: 400000, to: 800000, rate: 0.05 },
            { from: 800000, to: 1200000, rate: 0.10 },
            { from: 1200000, to: 1600000, rate: 0.15 },
            { from: 1600000, to: 2000000, rate: 0.20 },
            { from: 2000000, to: 2400000, rate: 0.25 },
            { from: 2400000, to: null, rate: 0.30 }
        ];

        let tax = 0;
        let remaining = taxableIncome;
        const breakdown = [];

        for (const b of brackets) {
            if (remaining <= 0) break;
            const width = b.to === null ? Number.POSITIVE_INFINITY : (b.to - b.from);
            const inBracket = Math.max(0, Math.min(remaining, width));
            if (inBracket > 0) {
                const taxForBracket = inBracket * b.rate;
                const cessForBracket = taxForBracket * 0.04;
                tax += taxForBracket;
                breakdown.push({
                    range: `${b.to === null ? `${formatINR(b.from)} - Above` : `${formatINR(b.from)} - ${formatINR(b.to)}`}`,
                    rate: `${(b.rate * 100).toFixed(0)}%`,
                    taxable: inBracket,
                    tax: taxForBracket,
                    cess: cessForBracket
                });
                remaining -= inBracket;
            }
        }

        // Calculate rebate, surcharge, and cess
        const rebate = taxableIncome <= 1200000 ? Math.min(60000, tax) : 0;
        const taxAfterRebate = Math.max(0, tax - rebate);

        // Surcharge calculation based on total income
        let surchargeRate = 0;
        if (income > 5000000 && income <= 10000000) {
            surchargeRate = 0.10;
        } else if (income > 10000000 && income <= 20000000) {
            surchargeRate = 0.15;
        } else if (income > 20000000 && income <= 50000000) {
            surchargeRate = 0.25;
        } else if (income > 50000000) {
            surchargeRate = 0.25;
        }

        const surcharge = taxAfterRebate * surchargeRate;
        let cess = (taxAfterRebate + surcharge) * 0.04;
        let totalTax = taxAfterRebate + surcharge + cess;

        updateQueryParams(income, useCustomStdDed, standardDeduction);

        // Generate results HTML
        displayResults(income, standardDeduction, taxableIncome, breakdown, tax, rebate, taxAfterRebate, surcharge, surchargeRate, cess, totalTax);
    }

    function displayResults(income, standardDeduction, taxableIncome, breakdown, tax, rebate, taxAfterRebate, surcharge, surchargeRate, cess, totalTax) {
        // Include cess column in the table
        const tableRows = breakdown.map(row => `
            <tr class="hover:bg-blue-50/50 transition-colors duration-150">
                <td class="px-2 sm:px-3 py-2 sm:py-3 text-left font-medium text-slate-800 text-xs sm:text-sm mobile-text-adjust">${row.range}</td>
                <td class="px-2 sm:px-3 py-2 sm:py-3 text-center">
                    <span class="inline-flex items-center px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-xs font-medium ${row.rate === '0%' ? 'bg-gray-100 text-gray-800' : 'bg-blue-100 text-blue-800'}">${row.rate}</span>
                </td>
                <td class="px-2 sm:px-3 py-2 sm:py-3 text-right font-mono text-slate-700 text-xs sm:text-sm">${formatINR(row.taxable)}</td>
                <td class="px-2 sm:px-3 py-2 sm:py-3 text-right font-mono font-semibold text-slate-900 text-xs sm:text-sm">${formatINR(row.tax)}</td>
                <td class="px-2 sm:px-3 py-2 sm:py-3 text-right font-mono text-slate-700 text-xs sm:text-sm">${formatINR(row.cess)}</td>
            </tr>
        `).join('');

        const totals = breakdown.reduce((acc, row) => {
            acc.taxable += row.taxable;
            acc.tax += row.tax;
            acc.cess += row.cess;
            return acc;
        }, { taxable: 0, tax: 0, cess: 0 });

        // Summary cards with improved mobile layout
        const summaryCards = [];

        // Income Tax card
        summaryCards.push(`
            <div class="bg-gradient-to-br from-blue-50 to-indigo-100 border border-blue-200 rounded-lg sm:rounded-xl p-4 sm:p-6 hover:shadow-md transition-all duration-200">
                <div class="flex items-center justify-between mb-2 sm:mb-3">
                    <div class="text-xs sm:text-sm font-medium text-blue-600 uppercase tracking-wide">Income Tax${rebate > 0 ? ' (Before Rebate)' : ''}</div>
                    <svg class="w-6 h-6 sm:w-8 sm:h-8 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z"/>
                    </svg>
                </div>
                <div class="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900">${formatINR(tax)}</div>
            </div>
        `);

        // Rebate card (if applicable)
        if (rebate > 0) {
            summaryCards.push(`
                <div class="bg-gradient-to-br from-green-50 to-emerald-100 border border-green-200 rounded-lg sm:rounded-xl p-4 sm:p-6 hover:shadow-md transition-all duration-200">
                    <div class="flex items-center justify-between mb-2 sm:mb-3">
                        <div class="text-xs sm:text-sm font-medium text-green-600 uppercase tracking-wide">Tax Rebate</div>
                        <svg class="w-6 h-6 sm:w-8 sm:h-8 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"/>
                        </svg>
                    </div>
                    <div class="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900">-${formatINR(rebate)}</div>
                </div>
            `);
        }

        // Surcharge card (if applicable)
        if (surcharge > 0) {
            const surchargeRatePercent = (surchargeRate * 100).toFixed(0);
            summaryCards.push(`
                <div class="bg-gradient-to-br from-orange-50 to-amber-100 border border-orange-200 rounded-lg sm:rounded-xl p-4 sm:p-6 hover:shadow-md transition-all duration-200">
                    <div class="flex items-center justify-between mb-2 sm:mb-3">
                        <div class="text-xs sm:text-sm font-medium text-orange-600 uppercase tracking-wide">Surcharge (${surchargeRatePercent}%)</div>
                        <svg class="w-6 h-6 sm:w-8 sm:h-8 text-orange-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"/>
                        </svg>
                    </div>
                    <div class="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900">${formatINR(surcharge)}</div>
                </div>
            `);
        }

        // Cess card
        if (cess > 0) {
            summaryCards.push(`
                <div class="bg-gradient-to-br from-purple-50 to-violet-100 border border-purple-200 rounded-lg sm:rounded-xl p-4 sm:p-6 hover:shadow-md transition-all duration-200">
                    <div class="flex items-center justify-between mb-2 sm:mb-3">
                        <div class="text-xs sm:text-sm font-medium text-purple-600 uppercase tracking-wide">Health & Education Cess (4%)</div>
                        <svg class="w-6 h-6 sm:w-8 sm:h-8 text-purple-500" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                    </div>
                    <div class="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900">${formatINR(cess)}</div>
                </div>
            `);
        }

        // Total tax card
        summaryCards.push(`
            <div class="bg-gradient-to-br from-slate-800 to-slate-900 text-white rounded-lg sm:rounded-xl p-4 sm:p-6 hover:shadow-lg transition-all duration-200 col-span-full">
                <div class="flex items-center justify-between mb-2 sm:mb-3">
                    <div class="text-xs sm:text-sm font-medium text-slate-200 uppercase tracking-wide">Total Tax Payable</div>
                    <svg class="w-6 h-6 sm:w-8 sm:h-8 text-slate-300" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M10 2a4 4 0 00-4 4v1H5a1 1 0 00-.994.89l-1 9A1 1 0 004 18h12a1 1 0 00.994-1.11l-1-9A1 1 0 0015 7h-1V6a4 4 0 00-4-4zm2 5V6a2 2 0 10-4 0v1h4zm-6 3a1 1 0 112 0 1 1 0 01-2 0zm7-1a1 1 0 100 2 1 1 0 000-2z"/>
                    </svg>
                </div>
                <div class="text-2xl sm:text-3xl lg:text-4xl font-bold">${formatINR(totalTax)}</div>
                ${totalTax === 0 ? '<p class="text-slate-300 text-xs sm:text-sm mt-2">🎉 No tax liability!</p>' : ''}
            </div>
        `);

        const summaryCardsHtml = summaryCards.join('');

        // Display results with animation - mobile optimized with CESS COLUMN RESTORED
        document.getElementById('result').innerHTML = `
            <div class="animate-slide-up space-y-6 sm:space-y-8">
                <!-- Header -->
                <div class="text-center">
                    <h2 class="text-xl sm:text-2xl lg:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500 mb-2 mobile-text-adjust">
                        Tax Calculation Results
                    </h2>
                    <p class="text-slate-600 text-xs sm:text-sm lg:text-base mobile-text-adjust">Financial Year 2025-26 • Assessment Year 2026-27</p>
                </div>

                <!-- Key Metrics -->
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                    <div class="bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl p-4 sm:p-6">
                        <div class="text-xs sm:text-sm font-medium text-slate-600 uppercase tracking-wide mb-2">Gross Income</div>
                        <div class="text-lg sm:text-xl lg:text-2xl font-bold text-slate-900">${formatINR(income)}</div>
                    </div>
                    <div class="bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl p-4 sm:p-6">
                        <div class="text-xs sm:text-sm font-medium text-slate-600 uppercase tracking-wide mb-2">Standard Deduction</div>
                        <div class="text-lg sm:text-xl lg:text-2xl font-bold text-slate-900">${formatINR(standardDeduction)}</div>
                    </div>
                    <div class="bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl p-4 sm:p-6">
                        <div class="text-xs sm:text-sm font-medium text-slate-600 uppercase tracking-wide mb-2">Taxable Income</div>
                        <div class="text-lg sm:text-xl lg:text-2xl font-bold text-slate-900">${formatINR(taxableIncome)}</div>
                    </div>
                </div>

                <!-- Tax Breakdown Table WITH CESS COLUMN -->
                <div class="bg-white rounded-lg sm:rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
                    <div class="bg-gradient-to-r from-blue-600 to-cyan-500 px-4 sm:px-6 py-3 sm:py-4">
                        <h3 class="text-base sm:text-lg lg:text-xl font-semibold text-white mobile-text-adjust">Tax Calculation Breakdown</h3>
                    </div>
                    <div class="overflow-x-auto table-container">
                        <table class="w-full min-w-full">
                            <thead class="bg-slate-50 border-b border-slate-200">
                                <tr>
                                    <th class="px-2 sm:px-3 py-3 sm:py-4 text-left font-semibold text-slate-700 text-xs sm:text-sm">Income Slab (₹)</th>
                                    <th class="px-2 sm:px-3 py-3 sm:py-4 text-center font-semibold text-slate-700 text-xs sm:text-sm">Tax Rate</th>
                                    <th class="px-2 sm:px-3 py-3 sm:py-4 text-right font-semibold text-slate-700 text-xs sm:text-sm">Taxable Amount (₹)</th>
                                    <th class="px-2 sm:px-3 py-3 sm:py-4 text-right font-semibold text-slate-700 text-xs sm:text-sm">Tax Amount (₹)</th>
                                    <th class="px-2 sm:px-3 py-3 sm:py-4 text-right font-semibold text-slate-700 text-xs sm:text-sm">Health & Education Cess (4%)</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100">
                                ${tableRows}
                            </tbody>
                            <tfoot class="bg-blue-50 border-t-2 border-blue-200">
                                <tr>
                                    <td class="px-2 sm:px-3 py-3 sm:py-4 text-right font-semibold text-slate-800 text-xs sm:text-sm" colspan="2">Total</td>
                                    <td class="px-2 sm:px-3 py-3 sm:py-4 text-right font-bold text-slate-900 font-mono text-xs sm:text-sm">${formatINR(totals.taxable)}</td>
                                    <td class="px-2 sm:px-3 py-3 sm:py-4 text-right font-bold text-slate-900 font-mono text-xs sm:text-sm">${formatINR(totals.tax)}</td>
                                    <td class="px-2 sm:px-3 py-3 sm:py-4 text-right font-bold text-slate-900 font-mono text-xs sm:text-sm">${formatINR(totals.cess)}</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>

                <!-- Summary Cards -->
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                    ${summaryCardsHtml}
                </div>

                <!-- Action Buttons -->
                <div class="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
                    <button id="shareBtn" type="button" class="flex items-center justify-center px-4 sm:px-6 py-3 bg-white border border-slate-300 rounded-lg sm:rounded-xl text-slate-700 font-medium hover:bg-slate-50 hover:shadow-md transition-all duration-200 touch-manipulation text-sm sm:text-base">
                        <svg class="w-4 h-4 sm:w-5 sm:h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z"/>
                        </svg>
                        Share Result
                    </button>
                    <button id="printBtn" type="button" class="flex items-center justify-center px-4 sm:px-6 py-3 bg-white border border-slate-300 rounded-lg sm:rounded-xl text-slate-700 font-medium hover:bg-slate-50 hover:shadow-md transition-all duration-200 touch-manipulation text-sm sm:text-base">
                        <svg class="w-4 h-4 sm:w-5 sm:h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M5 4v3H4a2 2 0 00-2 2v3a2 2 0 002 2h1v2a2 2 0 002 2h6a2 2 0 002-2v-2h1a2 2 0 002-2V9a2 2 0 00-2-2h-1V4a2 2 0 00-2-2H7a2 2 0 00-2 2zm8 0H7v3h6V4zm0 8H7v4h6v-4z"/>
                        </svg>
                        Print Result
                    </button>
                </div>

                <!-- Disclaimer -->
                <div class="bg-amber-50 border border-amber-200 rounded-lg sm:rounded-xl p-3 sm:p-4">
                    <div class="flex items-start">
                        <svg class="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 mt-0.5 mr-2 sm:mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"/>
                        </svg>
                        <div>
                            <p class="text-xs sm:text-sm text-amber-800 font-medium mobile-text-adjust">Important Disclaimer</p>
                            <p class="text-xs sm:text-sm text-amber-700 mt-1 mobile-text-adjust">
                                This calculator provides estimates based on the new tax regime for FY 2025-26.
                                Please consult with a tax professional or refer to official IT department guidelines for accurate tax planning.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Attach event listeners to new buttons
        const shareBtn = document.getElementById('shareBtn');
        const printBtn = document.getElementById('printBtn');

        shareBtn?.addEventListener('click', async () => {
            try {
                const url = window.location.href;
                if (navigator.share) {
                    await navigator.share({
                        title: 'Income Tax Calculation Result',
                        text: `My tax liability for FY 2025-26: ${formatINR(totalTax)}`,
                        url
                    });
                } else if (navigator.clipboard) {
                    await navigator.clipboard.writeText(url);
                    showToast('Calculation link copied to clipboard!');
                }
            } catch (e) {
                showToast('Unable to share at this time');
            }
        });

        printBtn?.addEventListener('click', () => {
            showToast('Preparing print preview...');
            setTimeout(() => window.print(), 300);
        });
    }

    // Event listeners
    document.getElementById('customStdDedToggle')?.addEventListener('change', function () {
        const input = document.getElementById('customStdDed');
        if (input) {
            input.disabled = !this.checked;
            if (!this.checked) {
                input.value = '75,000';
            }
        }
    });

    document.getElementById('income')?.addEventListener('input', () => {
        formatIncomeInput();
        updateIncomeHelper();
    });

    document.getElementById('customStdDed')?.addEventListener('input', formatStdDedInput);

    document.getElementById('income')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            calculateTax();
        }
    });

    document.getElementById('resetBtn')?.addEventListener('click', () => {
        const incomeEl = document.getElementById('income');
        const toggle = document.getElementById('customStdDedToggle');
        const stdEl = document.getElementById('customStdDed');

        if (incomeEl) incomeEl.value = '';
        if (toggle) toggle.checked = false;
        if (stdEl) { stdEl.value = '75,000'; stdEl.disabled = true; }

        document.getElementById('result').innerHTML = '';
        updateIncomeHelper();
        history.replaceState(null, '', location.pathname);
        showToast('Calculator has been reset');
    });

    // Quick amount button handlers
    document.querySelectorAll('[data-amount]')?.forEach(btn => {
        btn.addEventListener('click', () => {
            const amount = parseFloat(btn.getAttribute('data-amount'));
            const incomeEl = document.getElementById('income');
            if (incomeEl && !isNaN(amount)) {
                incomeEl.value = formatNumber(String(amount));
                updateIncomeHelper();
                incomeEl.focus();
                btn.classList.add('animate-bounce-subtle');
                setTimeout(() => btn.classList.remove('animate-bounce-subtle'), 600);
            }
        });
    });

    // Initialize from URL parameters
    setFromQueryParams();

    // Add subtle entrance animation
    document.querySelector('.bg-white\\/90').classList.add('animate-fade-in');

    // Focus management for mobile
    const incomeInput = document.getElementById('income');
    if (incomeInput && !incomeInput.value && window.innerWidth > 640) {
        setTimeout(() => incomeInput.focus(), 300);
    }
});
