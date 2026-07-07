/**
 * دوال مساعدة عامة
 */

/**
 * تنسيق التاريخ
 */
function formatDate(date, format = 'DD/MM/YYYY') {
    if (!date) return '';
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();

    return format
        .replace('DD', day)
        .replace('MM', month)
        .replace('YYYY', year);
}

/**
 * تنسيق التاريخ والوقت
 */
function formatDateTime(date) {
    if (!date) return '';
    const d = new Date(date);
    const dateStr = formatDate(d);
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${dateStr} ${hours}:${minutes}`;
}

/**
 * تنسيق الوقت
 */
function formatTime(time) {
    if (!time) return '';
    return time;
}

/**
 * تنسيق الأموال
 */
function formatCurrency(amount, currency = 'ريال') {
    const formatted = parseFloat(amount).toFixed(2);
    return `${formatted} ${currency}`;
}

/**
 * تحويل النص إلى حالة عنوان
 */
function toTitleCase(str) {
    if (!str) return '';
    return str.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());
}

/**
 * دالة البحث والفلترة
 */
function debounce(func, delay = 300) {
    let timeoutId;
    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func(...args), delay);
    };
}

/**
 * دالة الاختناق (Throttle)
 */
function throttle(func, limit = 300) {
    let inThrottle;
    return function (...args) {
        if (!inThrottle) {
            func(...args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

/**
 * حساب مدة الحجز
 */
function calculateDuration(startTime, endTime) {
    const start = new Date(`2000-01-01 ${startTime}`);
    const end = new Date(`2000-01-01 ${endTime}`);
    const diff = end - start;
    const minutes = Math.floor(diff / 60000);
    return minutes;
}

/**
 * إضافة دقائق إلى الوقت
 */
function addMinutesToTime(time, minutes) {
    const [hours, mins] = time.split(':').map(Number);
    const totalMinutes = hours * 60 + mins + minutes;
    const newHours = String(Math.floor(totalMinutes / 60) % 24).padStart(2, '0');
    const newMins = String(totalMinutes % 60).padStart(2, '0');
    return `${newHours}:${newMins}`;
}

/**
 * حساب المجموع
 */
function calculateTotal(items, priceKey = 'price') {
    return items.reduce((sum, item) => sum + (item[priceKey] || 0), 0);
}

/**
 * تجميع البيانات حسب مفتاح
 */
function groupBy(array, key) {
    return array.reduce((result, item) => {
        const group = item[key];
        if (!result[group]) {
            result[group] = [];
        }
        result[group].push(item);
        return result;
    }, {});
}

/**
 * ترتيب البيانات
 */
function sortBy(array, key, order = 'asc') {
    const sorted = [...array];
    sorted.sort((a, b) => {
        const aVal = a[key];
        const bVal = b[key];

        if (aVal < bVal) return order === 'asc' ? -1 : 1;
        if (aVal > bVal) return order === 'asc' ? 1 : -1;
        return 0;
    });
    return sorted;
}

/**
 * فلترة البيانات
 */
function filterBy(array, predicate) {
    return array.filter(predicate);
}

/**
 * البحث في البيانات
 */
function search(array, query, fields) {
    if (!query.trim()) return array;
    const lowerQuery = query.toLowerCase();
    
    return array.filter(item =>
        fields.some(field => {
            const value = item[field];
            return value && value.toString().toLowerCase().includes(lowerQuery);
        })
    );
}

/**
 * توليد معرف فريد
 */
function generateId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * نسخ إلى الحافظة
 */
async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch (err) {
        console.error('فشل النسخ إلى الحافظة:', err);
        return false;
    }
}

/**
 * تحميل ملف JSON
 */
function downloadJSON(data, filename = 'data.json') {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

/**
 * تحميل ملف CSV
 */
function downloadCSV(data, filename = 'data.csv') {
    if (data.length === 0) return;

    const headers = Object.keys(data[0]);
    const csv = [
        headers.join(','),
        ...data.map(row =>
            headers.map(header => {
                const value = row[header];
                // تعامل مع القيم التي تحتوي على فواصل
                if (value && value.toString().includes(',')) {
                    return `"${value}"`;
                }
                return value;
            }).join(',')
        )
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

/**
 * الحصول على اليوم الحالي بصيغة YYYY-MM-DD
 */
function getTodayDateString() {
    const today = new Date();
    return today.toISOString().split('T')[0];
}

/**
 * الحصول على غد بصيغة YYYY-MM-DD
 */
function getTomorrowDateString() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
}

/**
 * حساب الفرق بين تاريخين (أيام)
 */
function daysBetween(date1, date2) {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    const diff = Math.abs(d2 - d1);
    return Math.floor(diff / (1000 * 60 * 60 * 24));
}

/**
 * التحقق من ما إذا كان التاريخ اليوم
 */
function isToday(date) {
    const today = new Date();
    const checkDate = new Date(date);
    return (
        checkDate.getDate() === today.getDate() &&
        checkDate.getMonth() === today.getMonth() &&
        checkDate.getFullYear() === today.getFullYear()
    );
}

/**
 * التحقق من ما إذا كان التاريخ في الماضي
 */
function isPastDate(date) {
    const checkDate = new Date(date);
    checkDate.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return checkDate < today;
}

/**
 * التحقق من ما إذا كان التاريخ في المستقبل
 */
function isFutureDate(date) {
    return !isPastDate(date) && !isToday(date);
}

/**
 * حفظ البيانات في localStorage
 */
function saveToStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error('خطأ في حفظ البيانات:', error);
        return false;
    }
}

/**
 * استرجاع البيانات من localStorage
 */
function getFromStorage(key, defaultValue = null) {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
        console.error('خطأ في استرجاع البيانات:', error);
        return defaultValue;
    }
}

/**
 * حذف البيانات من localStorage
 */
function removeFromStorage(key) {
    try {
        localStorage.removeItem(key);
        return true;
    } catch (error) {
        console.error('خطأ في حذف البيانات:', error);
        return false;
    }
}

/**
 * إضافة مستمع حدث واحد فقط
 */
function addEventListenerOnce(element, event, handler) {
    const wrapper = (...args) => {
        handler(...args);
        element.removeEventListener(event, wrapper);
    };
    element.addEventListener(event, wrapper);
}

/**
 * تأخير للانتظار (Async)
 */
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * إنشاء عنصر DOM بسهولة
 */
function createElement(tag, options = {}) {
    const element = document.createElement(tag);
    
    if (options.className) {
        element.className = options.className;
    }
    
    if (options.id) {
        element.id = options.id;
    }
    
    if (options.text) {
        element.textContent = options.text;
    }
    
    if (options.html) {
        element.innerHTML = options.html;
    }
    
    if (options.attributes) {
        Object.entries(options.attributes).forEach(([key, value]) => {
            element.setAttribute(key, value);
        });
    }
    
    if (options.styles) {
        Object.assign(element.style, options.styles);
    }
    
    return element;
}

/**
 * إضافة عنصر إلى الـ DOM وإرجاعه
 */
function appendElement(parent, element) {
    parent.appendChild(element);
    return element;
}

/**
 * تنظيف محتويات عنصر
 */
function clearElement(element) {
    while (element.firstChild) {
        element.removeChild(element.firstChild);
    }
}

/**
 * إظهار عنصر
 */
function showElement(element) {
    element.style.display = '';
}

/**
 * إخفاء عنصر
 */
function hideElement(element) {
    element.style.display = 'none';
}

/**
 * تبديل ظهور عنصر
 */
function toggleElement(element) {
    element.style.display = element.style.display === 'none' ? '' : 'none';
}
