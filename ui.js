/**
 * إدارة واجهة المستخدم
 */

class UIManager {
    constructor() {
        this.currentScreen = 'bookings';
        this.data = {
            customers: [],
            bookings: [],
            services: [],
            transactions: [],
            settings: {}
        };
    }

    /**
     * تهيئة واجهة المستخدم
     */
    async init() {
        this.setupEventListeners();
        this.loadMenuItems();
        await this.loadData();
        this.renderBookings();
    }

    /**
     * إعداد مستمعي الأحداث
     */
    setupEventListeners() {
        // زر القائمة
        document.getElementById('menu-btn').addEventListener('click', () => this.toggleSidebar());
        document.getElementById('sidebar-overlay').addEventListener('click', () => this.closeSidebar());
        document.getElementById('close-sidebar').addEventListener('click', () => this.closeSidebar());

        // أيقونات الرأس
        document.getElementById('notifications-btn').addEventListener('click', () => this.showNotifications());
        document.getElementById('settings-btn').addEventListener('click', () => this.showScreen('settings'));

        // علامات تبويب الحجوزات
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.filterBookings(e.target.dataset.filter);
            });
        });

        // Event delegation للأزرار الديناميكية
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-action]');
            if (btn) {
                this.handleAction(btn.dataset.action, btn.dataset.id);
            }
        });
    }

    /**
     * تحميل عناصر القائمة
     */
    loadMenuItems() {
        const menuItems = [
            { id: 'bookings', icon: 'calendar-alt', label: 'الحجوزات' },
            { id: 'pos', icon: 'cash-register', label: 'نقطة البيع' },
            { id: 'customers', icon: 'users', label: 'العملاء' },
            { id: 'reports', icon: 'chart-line', label: 'التقارير' },
            { id: 'settings', icon: 'cog', label: 'الإعدادات' }
        ];

        const menu = document.getElementById('sidebar-menu');
        menu.innerHTML = menuItems.map(item => `
            <button class="menu-item" data-screen="${item.id}" aria-label="${item.label}">
                <i class="fas fa-${item.icon}"></i>
                <span>${item.label}</span>
            </button>
        `).join('');

        menu.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', () => {
                const screen = item.dataset.screen;
                this.showScreen(screen);
            });
        });
    }

    /**
     * تحميل البيانات من قاعدة البيانات
     */
    async loadData() {
        try {
            this.data.customers = await dbService.getAll(dbService.stores.customers);
            this.data.bookings = await dbService.getAll(dbService.stores.bookings);
            this.data.services = await dbService.getAll(dbService.stores.services);
            this.data.transactions = await dbService.getAll(dbService.stores.transactions);
            console.log('تم تحميل البيانات بنجاح');
        } catch (error) {
            console.error('خطأ في تحميل البيانات:', error);
            showNotification('خطأ في تحميل البيانات', 'error');
        }
    }

    /**
     * عرض الشاشة
     */
    showScreen(screenId) {
        // إخفاء جميع الشاشات
        document.querySelectorAll('.screen').forEach(screen => {
            screen.style.display = 'none';
        });

        // عرض الشاشة المطلوبة
        const screen = document.getElementById(`${screenId}-screen`);
        if (screen) {
            screen.style.display = 'block';
            this.currentScreen = screenId;
            this.closeSidebar();

            // تحديث محتوى الشاشة
            this.renderScreen(screenId);
        }
    }

    /**
     * تصيير محتوى الشاشة
     */
    renderScreen(screenId) {
        switch (screenId) {
            case 'bookings':
                this.renderBookings();
                break;
            case 'pos':
                this.renderPOS();
                break;
            case 'customers':
                this.renderCustomers();
                break;
            case 'reports':
                this.renderReports();
                break;
            case 'settings':
                this.renderSettings();
                break;
        }
    }

    /**
     * تصيير الحجوزات
     */
    renderBookings() {
        const container = document.getElementById('bookings-table-container');
        clearElement(container);

        if (this.data.bookings.length === 0) {
            container.innerHTML = '<div class="empty-state">لا توجد حجوزات</div>';
            return;
        }

        const bookingsHTML = this.data.bookings.map(booking => `
            <div class="booking-card">
                <div class="card-header">
                    <h3>${this.getCustomerName(booking.customerId)}</h3>
                    <span class="status-badge status-${booking.status}">${this.getStatusLabel(booking.status)}</span>
                </div>
                <div class="card-body">
                    <p><strong>التاريخ:</strong> ${formatDate(booking.bookingDate)}</p>
                    <p><strong>الوقت:</strong> ${booking.bookingTime}</p>
                    <p><strong>الخدمة:</strong> ${this.getServiceNames(booking.serviceId).join(', ')}</p>
                    <p><strong>السعر:</strong> ${formatCurrency(booking.totalPrice)}</p>
                </div>
                <div class="card-actions">
                    <button data-action="edit-booking" data-id="${booking.id}" class="btn btn-secondary">تعديل</button>
                    <button data-action="complete-booking" data-id="${booking.id}" class="btn btn-primary">إنهاء</button>
                    <button data-action="delete-booking" data-id="${booking.id}" class="btn btn-danger">حذف</button>
                </div>
            </div>
        `).join('');

        container.innerHTML = `<div class="bookings-list">${bookingsHTML}</div>`;
    }

    /**
     * تصيير نقطة البيع
     */
    renderPOS() {
        const container = document.getElementById('pos-content');
        clearElement(container);

        const posHTML = `
            <div class="pos-container">
                <div class="pos-services">
                    <h3>الخدمات</h3>
                    <div class="services-grid">
                        ${this.data.services.map(service => `
                            <button class="service-btn" data-action="add-to-cart" data-id="${service.id}">
                                <div>${service.name}</div>
                                <div class="price">${formatCurrency(service.price)}</div>
                            </button>
                        `).join('')}
                    </div>
                </div>
                <div class="pos-cart">
                    <h3>السلة</h3>
                    <div id="cart-items"></div>
                    <div class="cart-total">
                        <strong>الإجمالي:</strong>
                        <span id="cart-total">0 ريال</span>
                    </div>
                    <button class="btn btn-primary btn-block" data-action="checkout">إتمام البيع</button>
                </div>
            </div>
        `;

        container.innerHTML = posHTML;
    }

    /**
     * تصيير العملاء
     */
    renderCustomers() {
        const container = document.getElementById('customers-content');
        clearElement(container);

        if (this.data.customers.length === 0) {
            container.innerHTML = '<div class="empty-state">لا يوجد عملاء</div>';
            return;
        }

        const customersHTML = `
            <div class="customers-table">
                <table>
                    <thead>
                        <tr>
                            <th>الاسم</th>
                            <th>الهاتف</th>
                            <th>البريد الإلكتروني</th>
                            <th>الإجراءات</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${this.data.customers.map(customer => `
                            <tr>
                                <td>${customer.name}</td>
                                <td>${customer.phone || '-'}</td>
                                <td>${customer.email || '-'}</td>
                                <td>
                                    <button data-action="edit-customer" data-id="${customer.id}" class="btn-icon">
                                        <i class="fas fa-edit"></i>
                                    </button>
                                    <button data-action="delete-customer" data-id="${customer.id}" class="btn-icon danger">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;

        container.innerHTML = customersHTML;
    }

    /**
     * تصيير التقارير
     */
    renderReports() {
        const container = document.getElementById('reports-content');
        clearElement(container);

        const totalRevenue = calculateTotal(this.data.transactions.filter(t => t.type === 'income'), 'amount');
        const totalExpenses = calculateTotal(this.data.transactions.filter(t => t.type === 'expense'), 'amount');
        const todayBookings = this.data.bookings.filter(b => isToday(b.bookingDate)).length;

        const reportsHTML = `
            <div class="reports-grid">
                <div class="stat-card">
                    <div class="stat-label">إجمالي الإيرادات</div>
                    <div class="stat-value">${formatCurrency(totalRevenue)}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">إجمالي المصروفات</div>
                    <div class="stat-value">${formatCurrency(totalExpenses)}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">الربح</div>
                    <div class="stat-value profit">${formatCurrency(totalRevenue - totalExpenses)}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">حجوزات اليوم</div>
                    <div class="stat-value">${todayBookings}</div>
                </div>
            </div>
            <div class="actions-buttons">
                <button data-action="export-data" class="btn btn-secondary">تصدير البيانات</button>
                <button data-action="print-report" class="btn btn-secondary">طباعة التقرير</button>
            </div>
        `;

        container.innerHTML = reportsHTML;
    }

    /**
     * تصيير الإعدادات
     */
    renderSettings() {
        const container = document.getElementById('settings-content');
        clearElement(container);

        const settingsHTML = `
            <div class="settings-container">
                <div class="settings-group">
                    <h3>النسخ الاحتياطي والاستعادة</h3>
                    <button data-action="backup-data" class="btn btn-secondary">إنشاء نسخة احتياطية</button>
                    <button data-action="restore-data" class="btn btn-secondary">استعادة من نسخة</button>
                </div>
                <div class="settings-group">
                    <h3>البيانات</h3>
                    <button data-action="clear-all" class="btn btn-danger">حذف جميع البيانات</button>
                </div>
                <div class="settings-group">
                    <h3>الإحصائيات</h3>
                    <p>عدد العملاء: ${this.data.customers.length}</p>
                    <p>عدد الحجوزات: ${this.data.bookings.length}</p>
                    <p>عدد الخدمات: ${this.data.services.length}</p>
                    <p>عدد المعاملات: ${this.data.transactions.length}</p>
                </div>
            </div>
        `;

        container.innerHTML = settingsHTML;
    }

    /**
     * معالجة الإجراءات
     */
    async handleAction(action, id) {
        try {
            switch (action) {
                case 'edit-booking':
                    this.editBooking(id);
                    break;
                case 'complete-booking':
                    await this.completeBooking(id);
                    break;
                case 'delete-booking':
                    await this.deleteBooking(id);
                    break;
                case 'edit-customer':
                    this.editCustomer(id);
                    break;
                case 'delete-customer':
                    await this.deleteCustomer(id);
                    break;
                case 'export-data':
                    await this.exportData();
                    break;
                case 'backup-data':
                    await this.backupData();
                    break;
                case 'restore-data':
                    await this.restoreData();
                    break;
                case 'clear-all':
                    await this.clearAllData();
                    break;
            }
        } catch (error) {
            console.error('خطأ في تنفيذ الإجراء:', error);
            showNotification('حدث خطأ أثناء معالجة الطلب', 'error');
        }
    }

    /**
     * فلترة الحجوزات
     */
    filterBookings(filter) {
        let filtered = [...this.data.bookings];

        switch (filter) {
            case 'today':
                filtered = filtered.filter(b => isToday(b.bookingDate));
                break;
            case 'upcoming':
                filtered = filtered.filter(b => !isPastDate(b.bookingDate));
                break;
        }

        this.data.bookings = filtered;
        this.renderBookings();
    }

    /**
     * الحصول على اسم العميل
     */
    getCustomerName(customerId) {
        const customer = this.data.customers.find(c => c.id === customerId);
        return customer ? customer.name : 'عميل غير معروف';
    }

    /**
     * الحصول على أسماء الخدمات
     */
    getServiceNames(serviceIds) {
        if (!Array.isArray(serviceIds)) serviceIds = [serviceIds];
        return serviceIds.map(id => {
            const service = this.data.services.find(s => s.id === id);
            return service ? service.name : 'خدمة غير معروفة';
        });
    }

    /**
     * الحصول على تسمية الحالة
     */
    getStatusLabel(status) {
        const labels = {
            'pending': 'قيد الانتظار',
            'confirmed': 'مؤكد',
            'completed': 'مكتمل',
            'cancelled': 'ملغي'
        };
        return labels[status] || status;
    }

    /**
     * إنهاء الحجز
     */
    async completeBooking(id) {
        if (!(await confirmAction('هل تريد إنهاء هذا الحجز؟'))) return;

        try {
            const booking = await dbService.get(dbService.stores.bookings, parseInt(id));
            booking.status = 'completed';
            booking.completedAt = new Date().toISOString();

            // إضافة معاملة مالية
            const transaction = {
                type: 'income',
                amount: booking.totalPrice,
                date: new Date().toISOString(),
                description: `دفع عن حجز ${this.getCustomerName(booking.customerId)}`,
                bookingId: id
            };

            await dbService.update(dbService.stores.bookings, booking);
            await dbService.add(dbService.stores.transactions, transaction);

            showNotification('تم إنهاء الحجز بنجاح', 'success');
            await this.loadData();
            this.renderBookings();
        } catch (error) {
            console.error('خطأ في إنهاء الحجز:', error);
            showNotification('خطأ في إنهاء الحجز', 'error');
        }
    }

    /**
     * حذف الحجز
     */
    async deleteBooking(id) {
        if (!(await confirmAction('هل تريد حذف هذا الحجز؟'))) return;

        try {
            await dbService.delete(dbService.stores.bookings, parseInt(id));
            showNotification('تم حذف الحجز بنجاح', 'success');
            await this.loadData();
            this.renderBookings();
        } catch (error) {
            console.error('خطأ في حذف الحجز:', error);
            showNotification('خطأ في حذف الحجز', 'error');
        }
    }

    /**
     * حذف العميل
     */
    async deleteCustomer(id) {
        if (!(await confirmAction('هل تريد حذف هذا العميل؟'))) return;

        try {
            await dbService.delete(dbService.stores.customers, parseInt(id));
            showNotification('تم حذف العميل بنجاح', 'success');
            await this.loadData();
            this.renderCustomers();
        } catch (error) {
            console.error('خطأ في حذف العميل:', error);
            showNotification('خطأ في حذف العميل', 'error');
        }
    }

    /**
     * تصدير البيانات
     */
    async exportData() {
        try {
            const backup = await dbService.exportData();
            const filename = `salon-backup-${formatDate(new Date(), 'YYYY-MM-DD')}.json`;
            downloadJSON(backup, filename);
            showNotification('تم تصدير البيانات بنجاح', 'success');
        } catch (error) {
            console.error('خطأ في تصدير البيانات:', error);
            showNotification('خطأ في تصدير البيانات', 'error');
        }
    }

    /**
     * نسخ احتياطية
     */
    async backupData() {
        try {
            const backup = await dbService.exportData();
            const filename = `salon-backup-${formatDate(new Date(), 'YYYY-MM-DD-HHmmss')}.json`;
            downloadJSON(backup, filename);
            showNotification('تم إنشاء نسخة احتياطية بنجاح', 'success');
        } catch (error) {
            console.error('خطأ في إنشاء نسخة احتياطية:', error);
            showNotification('خطأ في إنشاء النسخة الاحتياطية', 'error');
        }
    }

    /**
     * استعادة البيانات
     */
    async restoreData() {
        const input = createElement('input', {
            attributes: { type: 'file', accept: '.json' }
        });

        input.onchange = async (e) => {
            const file = e.target.files[0];
            const reader = new FileReader();

            reader.onload = async (event) => {
                try {
                    const backup = JSON.parse(event.target.result);
                    await dbService.importData(backup);
                    await this.loadData();
                    this.renderBookings();
                    showNotification('تم استعادة البيانات بنجاح', 'success');
                } catch (error) {
                    console.error('خطأ في استعادة البيانات:', error);
                    showNotification('خطأ في استعادة البيانات', 'error');
                }
            };

            reader.readAsText(file);
        };

        input.click();
    }

    /**
     * حذف جميع البيانات
     */
    async clearAllData() {
        if (!(await confirmAction('تحذير: هذا سيحذف جميع البيانات. هل تريد الاستمرار؟'))) return;

        try {
            for (const store of Object.values(dbService.stores)) {
                await dbService.clear(store);
            }
            this.data = {
                customers: [],
                bookings: [],
                services: [],
                transactions: [],
                settings: {}
            };
            this.renderBookings();
            showNotification('تم حذف جميع البيانات', 'success');
        } catch (error) {
            console.error('خطأ في حذف البيانات:', error);
            showNotification('خطأ في حذف البيانات', 'error');
        }
    }

    /**
     * تبديل السايدبار
     */
    toggleSidebar() {
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('sidebar-overlay');
        sidebar.classList.toggle('active');
        overlay.classList.toggle('active');
    }

    /**
     * إغلاق السايدبار
     */
    closeSidebar() {
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('sidebar-overlay');
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
    }

    /**
     * عرض الإشعارات
     */
    showNotifications() {
        showNotification('لا توجد إشعارات جديدة', 'info');
    }

    /**
     * طرق مساعدة للتحرير (يمكن توسيعها لاحقاً)
     */
    editBooking(id) {
        showNotification('ميزة التحرير قيد التطوير', 'info');
    }

    editCustomer(id) {
        showNotification('ميزة التحرير قيد التطوير', 'info');
    }
}

/**
 * عرض الإشعارات
 */
function showNotification(message, type = 'info') {
    const toast = document.getElementById('notification-toast');
    const toastClass = `notification-${type}`;
    
    toast.textContent = message;
    toast.className = `notification-toast ${toastClass}`;
    toast.style.display = 'block';

    // تحديث الشارة
    const badge = document.getElementById('notification-badge');
    badge.style.display = 'block';

    setTimeout(() => {
        toast.style.display = 'none';
        badge.style.display = 'none';
    }, 4000);
}

// إنشاء مثيل من مدير الواجهة
const uiManager = new UIManager();
