/**
 * دوال التحقق من صحة البيانات
 */

class DataValidator {
    /**
     * التحقق من صحة بيانات العميل
     */
    static validateCustomer(customer) {
        const errors = [];

        // التحقق من الاسم
        if (!customer.name || !customer.name.trim()) {
            errors.push('اسم العميل مطلوب');
        } else if (customer.name.length < 2) {
            errors.push('اسم العميل يجب أن يكون 2 أحرف على الأقل');
        } else if (customer.name.length > 100) {
            errors.push('اسم العميل يجب أن لا يتجاوز 100 حرف');
        }

        // التحقق من رقم الهاتف
        if (customer.phone) {
            if (!this.isValidPhoneNumber(customer.phone)) {
                errors.push('رقم الهاتف غير صحيح');
            }
        }

        // التحقق من البريد الإلكتروني (اختياري)
        if (customer.email && !this.isValidEmail(customer.email)) {
            errors.push('البريد الإلكتروني غير صحيح');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * التحقق من صحة بيانات الحجز
     */
    static validateBooking(booking) {
        const errors = [];

        // التحقق من العميل
        if (!booking.customerId) {
            errors.push('العميل مطلوب');
        }

        // التحقق من التاريخ
        if (!booking.bookingDate) {
            errors.push('التاريخ مطلوب');
        } else {
            const bookingDate = new Date(booking.bookingDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (bookingDate < today) {
                errors.push('لا يمكن إنشاء حجز في الماضي');
            }
        }

        // التحقق من الوقت
        if (!booking.bookingTime) {
            errors.push('الوقت مطلوب');
        } else if (!this.isValidTime(booking.bookingTime)) {
            errors.push('صيغة الوقت غير صحيحة');
        }

        // التحقق من الخدمة
        if (!booking.serviceId || !Array.isArray(booking.serviceId) || booking.serviceId.length === 0) {
            errors.push('يجب اختيار خدمة واحدة على الأقل');
        }

        // التحقق من السعر
        if (booking.totalPrice === undefined || booking.totalPrice === null) {
            errors.push('السعر مطلوب');
        } else if (booking.totalPrice < 0) {
            errors.push('السعر لا يمكن أن يكون سالباً');
        } else if (booking.totalPrice === 0 && !booking.notes?.includes('مجاني')) {
            // تحذير فقط
            console.warn('تم إنشاء حجز بسعر صفر');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * التحقق من صحة بيانات الخدمة
     */
    static validateService(service) {
        const errors = [];

        // التحقق من الاسم
        if (!service.name || !service.name.trim()) {
            errors.push('اسم الخدمة مطلوب');
        } else if (service.name.length > 100) {
            errors.push('اسم الخدمة يجب أن لا يتجاوز 100 حرف');
        }

        // التحقق من السعر
        if (service.price === undefined || service.price === null) {
            errors.push('السعر مطلوب');
        } else if (service.price < 0) {
            errors.push('السعر لا يمكن أن يكون سالباً');
        }

        // التحقق من المدة
        if (!service.duration || service.duration <= 0) {
            errors.push('المدة يجب أن تكون أكثر من صفر');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * التحقق من صحة بيانات المعاملة المالية
     */
    static validateTransaction(transaction) {
        const errors = [];

        // التحقق من النوع
        const validTypes = ['income', 'expense', 'payment', 'refund'];
        if (!transaction.type || !validTypes.includes(transaction.type)) {
            errors.push('نوع المعاملة غير صحيح');
        }

        // التحقق من المبلغ
        if (transaction.amount === undefined || transaction.amount === null) {
            errors.push('المبلغ مطلوب');
        } else if (transaction.amount <= 0) {
            errors.push('المبلغ يجب أن يكون موجباً');
        }

        // التحقق من التاريخ
        if (!transaction.date) {
            errors.push('التاريخ مطلوب');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * التحقق من صحة رقم الهاتف
     */
    static isValidPhoneNumber(phone) {
        // قبول أرقام هاتف بصيغ مختلفة
        const phoneRegex = /^(\+?[0-9]{1,3})?[-.\s]?([0-9]{3})[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})$/;
        return phoneRegex.test(phone.replace(/\s/g, ''));
    }

    /**
     * التحقق من صحة البريد الإلكتروني
     */
    static isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * التحقق من صيغة الوقت (HH:MM)
     */
    static isValidTime(time) {
        const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
        return timeRegex.test(time);
    }

    /**
     * تنظيف البيانات - إزالة الأحرف الخاصة والفراغات الزائدة
     */
    static sanitizeString(str) {
        if (!str) return '';
        return str.trim().replace(/\s+/g, ' ');
    }

    /**
     * تحويل السعر إلى رقم صحيح
     */
    static parsePrice(price) {
        const parsed = parseFloat(price);
        return isNaN(parsed) ? 0 : Math.max(0, parsed);
    }

    /**
     * التحقق من صحة النطاق الزمني
     */
    static isValidDateRange(startDate, endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        return start <= end;
    }

    /**
     * التحقق من صحة الحالة
     */
    static isValidBookingStatus(status) {
        const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
        return validStatuses.includes(status);
    }
}

/**
 * دالة التأكيد الموحدة (استبدال confirm())
 */
async function confirmAction(message, title = 'تأكيد') {
    return new Promise(resolve => {
        const confirmed = confirm(`${title}\n\n${message}`);
        resolve(confirmed);
    });
}

/**
 * دالة التنبيه الموحدة (استبدال alert())
 */
function showAlert(message, type = 'info') {
    // يمكن تطويرها لاحقاً لاستخدام modal مخصص
    showNotification(message, type);
}
