/**
 * خدمة قاعدة البيانات
 * توفر واجهة موحدة للتعامل مع IndexedDB
 */

class DatabaseService {
    constructor() {
        this.dbName = 'SalonDB';
        this.version = 1;
        this.db = null;
        this.stores = {
            customers: 'customers',
            bookings: 'bookings',
            services: 'services',
            transactions: 'transactions',
            settings: 'settings'
        };
    }

    /**
     * تهيئة قاعدة البيانات
     */
    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);

            request.onerror = () => {
                console.error('خطأ في فتح قاعدة البيانات:', request.error);
                reject(request.error);
            };

            request.onsuccess = () => {
                this.db = request.result;
                console.log('تم فتح قاعدة البيانات بنجاح');
                resolve(this.db);
            };

            request.onupgradeneeded = (e) => {
                this.db = e.target.result;
                this.createStores();
            };
        });
    }

    /**
     * إنشاء المتاجر
     */
    createStores() {
        // متجر العملاء
        if (!this.db.objectStoreNames.contains(this.stores.customers)) {
            const customerStore = this.db.createObjectStore(this.stores.customers, { keyPath: 'id', autoIncrement: true });
            customerStore.createIndex('name', 'name', { unique: false });
            customerStore.createIndex('phone', 'phone', { unique: false });
            console.log('تم إنشاء متجر العملاء');
        }

        // متجر الحجوزات
        if (!this.db.objectStoreNames.contains(this.stores.bookings)) {
            const bookingStore = this.db.createObjectStore(this.stores.bookings, { keyPath: 'id', autoIncrement: true });
            bookingStore.createIndex('customerId', 'customerId', { unique: false });
            bookingStore.createIndex('date', 'date', { unique: false });
            bookingStore.createIndex('status', 'status', { unique: false });
            console.log('تم إنشاء متجر الحجوزات');
        }

        // متجر الخدمات
        if (!this.db.objectStoreNames.contains(this.stores.services)) {
            const serviceStore = this.db.createObjectStore(this.stores.services, { keyPath: 'id', autoIncrement: true });
            serviceStore.createIndex('name', 'name', { unique: false });
            console.log('تم إنشاء متجر الخدمات');
        }

        // متجر المعاملات المالية
        if (!this.db.objectStoreNames.contains(this.stores.transactions)) {
            const transactionStore = this.db.createObjectStore(this.stores.transactions, { keyPath: 'id', autoIncrement: true });
            transactionStore.createIndex('date', 'date', { unique: false });
            transactionStore.createIndex('type', 'type', { unique: false });
            console.log('تم إنشاء متجر المعاملات');
        }

        // متجر الإعدادات
        if (!this.db.objectStoreNames.contains(this.stores.settings)) {
            this.db.createObjectStore(this.stores.settings, { keyPath: 'key' });
            console.log('تم إنشاء متجر الإعدادات');
        }
    }

    /**
     * الحصول على عنصر من المتجر
     */
    async get(storeName, key) {
        return this.executeTransaction(storeName, 'readonly', (store) => {
            return store.get(key);
        });
    }

    /**
     * إضافة عنصر إلى المتجر
     */
    async add(storeName, data) {
        if (!this.validateStore(storeName)) {
            throw new Error(`المتجر "${storeName}" غير موجود`);
        }
        return this.executeTransaction(storeName, 'readwrite', (store) => {
            return store.add(data);
        });
    }

    /**
     * تحديث عنصر في المتجر
     */
    async update(storeName, data) {
        if (!this.validateStore(storeName)) {
            throw new Error(`المتجر "${storeName}" غير موجود`);
        }
        return this.executeTransaction(storeName, 'readwrite', (store) => {
            return store.put(data);
        });
    }

    /**
     * حذف عنصر من المتجر
     */
    async delete(storeName, key) {
        if (!this.validateStore(storeName)) {
            throw new Error(`المتجر "${storeName}" غير موجود`);
        }
        return this.executeTransaction(storeName, 'readwrite', (store) => {
            return store.delete(key);
        });
    }

    /**
     * الحصول على جميع العناصر من المتجر
     */
    async getAll(storeName) {
        if (!this.validateStore(storeName)) {
            throw new Error(`المتجر "${storeName}" غير موجود`);
        }
        return this.executeTransaction(storeName, 'readonly', (store) => {
            return store.getAll();
        });
    }

    /**
     * البحث باستخدام الفهرس
     */
    async getByIndex(storeName, indexName, value) {
        if (!this.validateStore(storeName)) {
            throw new Error(`المتجر "${storeName}" غير موجود`);
        }
        return this.executeTransaction(storeName, 'readonly', (store) => {
            const index = store.index(indexName);
            return index.getAll(value);
        });
    }

    /**
     * البحث بنطاق من القيم
     */
    async getByRange(storeName, indexName, startValue, endValue) {
        if (!this.validateStore(storeName)) {
            throw new Error(`المتجر "${storeName}" غير موجود`);
        }
        return this.executeTransaction(storeName, 'readonly', (store) => {
            const index = store.index(indexName);
            const range = IDBKeyRange.bound(startValue, endValue, false, false);
            return index.getAll(range);
        });
    }

    /**
     * حذف جميع البيانات من المتجر
     */
    async clear(storeName) {
        if (!this.validateStore(storeName)) {
            throw new Error(`المتجر "${storeName}" غير موجود`);
        }
        return this.executeTransaction(storeName, 'readwrite', (store) => {
            return store.clear();
        });
    }

    /**
     * تنفيذ عملية على المتجر
     */
    private executeTransaction(storeName, mode, operation) {
        return new Promise((resolve, reject) => {
            try {
                const transaction = this.db.transaction([storeName], mode);
                const store = transaction.objectStore(storeName);
                const request = operation(store);

                request.onsuccess = () => {
                    resolve(request.result);
                };

                request.onerror = () => {
                    console.error('خطأ في العملية:', request.error);
                    reject(request.error);
                };

                transaction.onerror = () => {
                    console.error('خطأ في المعاملة:', transaction.error);
                    reject(transaction.error);
                };
            } catch (error) {
                console.error('خطأ في تنفيذ العملية:', error);
                reject(error);
            }
        });
    }

    /**
     * التحقق من وجود المتجر
     */
    validateStore(storeName) {
        return Object.values(this.stores).includes(storeName);
    }

    /**
     * تصدير جميع البيانات (نسخة احتياطية)
     */
    async exportData() {
        const backup = {};
        for (const storeName of Object.values(this.stores)) {
            backup[storeName] = await this.getAll(storeName);
        }
        return backup;
    }

    /**
     * استيراد البيانات من نسخة احتياطية
     */
    async importData(backup) {
        for (const [storeName, data] of Object.entries(backup)) {
            if (this.validateStore(storeName)) {
                await this.clear(storeName);
                for (const item of data) {
                    await this.add(storeName, item);
                }
            }
        }
    }

    /**
     * حذف قاعدة البيانات بالكامل
     */
    async deleteDatabase() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.deleteDatabase(this.dbName);
            request.onsuccess = () => {
                this.db = null;
                resolve();
            };
            request.onerror = () => reject(request.error);
        });
    }
}

// إنشاء مثيل عام من خدمة قاعدة البيانات
const dbService = new DatabaseService();
