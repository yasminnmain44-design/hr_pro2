/**
 * تطبيق إدارة صالون التجميل
 * نقطة البداية الرئيسية للتطبيق
 */

class SalonApp {
    constructor() {
        this.isInitialized = false;
        this.config = {
            appVersion: '1.0.0',
            appName: 'نظام إدارة صالون التجميل'
        };
    }

    /**
     * تهيئة التطبيق
     */
    async init() {
        try {
            console.log(`تهيئة ${this.config.appName} v${this.config.appVersion}`);

            // تهيئة قاعدة البيانات
            await this.initDatabase();

            // تهيئة واجهة المستخدم
            await this.initUI();

            // إنشاء بيانات افتراضية (إذا لم تكن موجودة)
            await this.createDefaultData();

            this.isInitialized = true;
            console.log('تم تهيئة التطبيق بنجاح');
        } catch (error) {
            console.error('خطأ في تهيئة التطبيق:', error);
            showNotification('خطأ في تحميل التطبيق. يرجى إعادة تحميل الصفحة', 'error');
        }
    }

    /**
     * تهيئة قاعدة البيانات
     */
    async initDatabase() {
        try {
            await dbService.init();
            console.log('تم تهيئة قاعدة البيانات بنجاح');
        } catch (error) {
            console.error('خطأ في تهيئة قاعدة البيانات:', error);
            throw error;
        }
    }

    /**
     * تهيئة واجهة المستخدم
     */
    async initUI() {
        try {
            await uiManager.init();
            console.log('تم تهيئة واجهة المستخدم بنجاح');
        } catch (error) {
            console.error('خطأ في تهيئة واجهة المستخدم:', error);
            throw error;
        }
    }

    /**
     * إنشاء بيانات افتراضية
     */
    async createDefaultData() {
        try {
            // التحقق من وجود خدمات
            const services = await dbService.getAll(dbService.stores.services);
            
            if (services.length === 0) {
                const defaultServices = [
                    { name: 'قص شعر', price: 50, duration: 30 },
                    { name: 'تسريح', price: 75, duration: 45 },
                    { name: 'صبغة', price: 150, duration: 60 },
                    { name: 'ترميم', price: 100, duration: 45 },
                    { name: 'مكياج', price: 120, duration: 60 },
                    { name: 'العناية بالبشرة', price: 80, duration: 45 }
                ];

                for (const service of defaultServices) {
                    await dbService.add(dbService.stores.services, service);
                }

                console.log('تم إنشاء الخدمات الافتراضية');
                uiManager.data.services = defaultServices;
            }
        } catch (error) {
            console.error('خطأ في إنشاء البيانات الافتراضية:', error);
            // لا نرفع الخطأ لأن هذا ليس حرجاً
        }
    }

    /**
     * الحصول على معلومات التطبيق
     */
    getAppInfo() {
        return {
            name: this.config.appName,
            version: this.config.appVersion,
            initialized: this.isInitialized
        };
    }

    /**
     * إعادة تحميل البيانات
     */
    async reload() {
        try {
            await uiManager.loadData();
            uiManager.renderScreen(uiManager.currentScreen);
            showNotification('تم تحديث البيانات', 'success');
        } catch (error) {
            console.error('خطأ في تحديث البيانات:', error);
            showNotification('خطأ في تحديث البيانات', 'error');
        }
    }
}

/**
 * إنشاء مثيل من التطبيق الرئيسي
 */
const app = new SalonApp();

/**
 * تشغيل التطبيق عند تحميل الصفحة
 */
document.addEventListener('DOMContentLoaded', async () => {
    try {
        // إضافة تأخير صغير للتأكد من تحميل جميع الملفات
        await new Promise(resolve => setTimeout(resolve, 100));
        await app.init();
    } catch (error) {
        console.error('خطأ حرج في التطبيق:', error);
    }
});

/**
 * التعامل مع أخطاء JavaScript غير المعالجة
 */
window.addEventListener('error', (event) => {
    console.error('خطأ غير معالج:', event.error);
    showNotification('حدث خطأ غير متوقع. يرجى التحقق من وحدة التحكم', 'error');
});

/**
 * التعامل مع Promise rejections غير المعالجة
 */
window.addEventListener('unhandledrejection', (event) => {
    console.error('Promise rejection غير معالج:', event.reason);
    showNotification('حدث خطأ. يرجى التحقق من وحدة التحكم', 'error');
});

/**
 * اختصارات لوحة المفاتيح
 */
document.addEventListener('keydown', (e) => {
    // Ctrl+S لحفظ البيانات
    if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        uiManager.backupData();
    }

    // Escape لإغلاق السايدبار
    if (e.key === 'Escape') {
        uiManager.closeSidebar();
    }

    // Ctrl+R لإعادة تحميل البيانات
    if (e.ctrlKey && e.key === 'r') {
        e.preventDefault();
        app.reload();
    }
});

/**
 * تصدير دوال مهمة للوصول العام
 */
window.appAPI = {
    getAppInfo: () => app.getAppInfo(),
    reloadData: () => app.reload(),
    exportData: () => uiManager.exportData(),
    backupData: () => uiManager.backupData(),
    clearData: () => uiManager.clearAllData(),
    showScreen: (screenId) => uiManager.showScreen(screenId),
    getCurrentScreen: () => uiManager.currentScreen,
    getData: () => uiManager.data
};

console.log('يمكنك استخدام appAPI في وحدة التحكم للوصول إلى دوال التطبيق');
