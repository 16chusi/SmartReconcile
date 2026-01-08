export namespace models {
	
	export class AppSettings {
	    language: string;
	    theme: string;
	    checkUpdate: boolean;
	    autoSave: boolean;
	    saveInterval: number;
	
	    static createFrom(source: any = {}) {
	        return new AppSettings(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.language = source["language"];
	        this.theme = source["theme"];
	        this.checkUpdate = source["checkUpdate"];
	        this.autoSave = source["autoSave"];
	        this.saveInterval = source["saveInterval"];
	    }
	}
	export class BankTransaction {
	    id: number;
	    fileId: number;
	    userId: number;
	    sequenceNo: number;
	    bookingDate: string;
	    valueDate: string;
	    transactionType: string;
	    voucherType: string;
	    voucherNo: string;
	    details: string;
	    debitAmount: number;
	    creditAmount: number;
	    balance: number;
	    referenceNo: string;
	    notes: string;
	    companyName: string;
	    companyId?: number;
	    // Go type: time
	    createdAt: any;
	
	    static createFrom(source: any = {}) {
	        return new BankTransaction(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.fileId = source["fileId"];
	        this.userId = source["userId"];
	        this.sequenceNo = source["sequenceNo"];
	        this.bookingDate = source["bookingDate"];
	        this.valueDate = source["valueDate"];
	        this.transactionType = source["transactionType"];
	        this.voucherType = source["voucherType"];
	        this.voucherNo = source["voucherNo"];
	        this.details = source["details"];
	        this.debitAmount = source["debitAmount"];
	        this.creditAmount = source["creditAmount"];
	        this.balance = source["balance"];
	        this.referenceNo = source["referenceNo"];
	        this.notes = source["notes"];
	        this.companyName = source["companyName"];
	        this.companyId = source["companyId"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class Company {
	    id: number;
	    userId: number;
	    name: string;
	    shortName: string;
	    taxId: string;
	    contactPerson: string;
	    phone: string;
	    address: string;
	    autoCreated: boolean;
	    // Go type: time
	    createdAt: any;
	    // Go type: time
	    updatedAt: any;
	
	    static createFrom(source: any = {}) {
	        return new Company(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.userId = source["userId"];
	        this.name = source["name"];
	        this.shortName = source["shortName"];
	        this.taxId = source["taxId"];
	        this.contactPerson = source["contactPerson"];
	        this.phone = source["phone"];
	        this.address = source["address"];
	        this.autoCreated = source["autoCreated"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	        this.updatedAt = this.convertValues(source["updatedAt"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class CompanyComparison {
	    company_name: string;
	    prepaid_amount: number;
	    prepaid_times: number;
	    consumption_amount: number;
	    consumption_times: number;
	    balance: number;
	    is_agency: boolean;
	    is_negative: boolean;
	
	    static createFrom(source: any = {}) {
	        return new CompanyComparison(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.company_name = source["company_name"];
	        this.prepaid_amount = source["prepaid_amount"];
	        this.prepaid_times = source["prepaid_times"];
	        this.consumption_amount = source["consumption_amount"];
	        this.consumption_times = source["consumption_times"];
	        this.balance = source["balance"];
	        this.is_agency = source["is_agency"];
	        this.is_negative = source["is_negative"];
	    }
	}
	export class CompanyConsumptionTrend {
	    company_name: string;
	    monthly_data: Record<string, number>;
	    total: number;
	
	    static createFrom(source: any = {}) {
	        return new CompanyConsumptionTrend(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.company_name = source["company_name"];
	        this.monthly_data = source["monthly_data"];
	        this.total = source["total"];
	    }
	}
	export class CompanySummary {
	    companyId: number;
	    companyName: string;
	    totalAmount: number;
	    count: number;
	    lastPaymentDate: string;
	
	    static createFrom(source: any = {}) {
	        return new CompanySummary(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.companyId = source["companyId"];
	        this.companyName = source["companyName"];
	        this.totalAmount = source["totalAmount"];
	        this.count = source["count"];
	        this.lastPaymentDate = source["lastPaymentDate"];
	    }
	}
	export class ExportConfig {
	    defaultFormat: string;
	    exportPath: string;
	    includeHeaders: boolean;
	
	    static createFrom(source: any = {}) {
	        return new ExportConfig(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.defaultFormat = source["defaultFormat"];
	        this.exportPath = source["exportPath"];
	        this.includeHeaders = source["includeHeaders"];
	    }
	}
	export class SecurityConfig {
	    passwordHash: string;
	    sessionTimeout: number;
	    encryptData: boolean;
	
	    static createFrom(source: any = {}) {
	        return new SecurityConfig(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.passwordHash = source["passwordHash"];
	        this.sessionTimeout = source["sessionTimeout"];
	        this.encryptData = source["encryptData"];
	    }
	}
	export class UISettings {
	    sidebarCollapsed: boolean;
	    tablePageSize: number;
	    showWelcome: boolean;
	    enableAnimation: boolean;
	
	    static createFrom(source: any = {}) {
	        return new UISettings(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.sidebarCollapsed = source["sidebarCollapsed"];
	        this.tablePageSize = source["tablePageSize"];
	        this.showWelcome = source["showWelcome"];
	        this.enableAnimation = source["enableAnimation"];
	    }
	}
	export class LLMConfig {
	    provider: string;
	    apiKey: string;
	    baseUrl: string;
	    model: string;
	    temperature: number;
	    maxTokens: number;
	
	    static createFrom(source: any = {}) {
	        return new LLMConfig(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.provider = source["provider"];
	        this.apiKey = source["apiKey"];
	        this.baseUrl = source["baseUrl"];
	        this.model = source["model"];
	        this.temperature = source["temperature"];
	        this.maxTokens = source["maxTokens"];
	    }
	}
	export class LogConfig {
	    level: string;
	    path: string;
	    maxSize: number;
	    maxBackups: number;
	    maxAge: number;
	
	    static createFrom(source: any = {}) {
	        return new LogConfig(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.level = source["level"];
	        this.path = source["path"];
	        this.maxSize = source["maxSize"];
	        this.maxBackups = source["maxBackups"];
	        this.maxAge = source["maxAge"];
	    }
	}
	export class WindowConfig {
	    width: number;
	    height: number;
	    x: number;
	    y: number;
	    maximized: boolean;
	    alwaysOnTop: boolean;
	
	    static createFrom(source: any = {}) {
	        return new WindowConfig(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.width = source["width"];
	        this.height = source["height"];
	        this.x = source["x"];
	        this.y = source["y"];
	        this.maximized = source["maximized"];
	        this.alwaysOnTop = source["alwaysOnTop"];
	    }
	}
	export class Config {
	    Window: WindowConfig;
	    Log: LogConfig;
	    LLM: LLMConfig;
	    App: AppSettings;
	    UI: UISettings;
	    Security: SecurityConfig;
	    Export: ExportConfig;
	
	    static createFrom(source: any = {}) {
	        return new Config(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.Window = this.convertValues(source["Window"], WindowConfig);
	        this.Log = this.convertValues(source["Log"], LogConfig);
	        this.LLM = this.convertValues(source["LLM"], LLMConfig);
	        this.App = this.convertValues(source["App"], AppSettings);
	        this.UI = this.convertValues(source["UI"], UISettings);
	        this.Security = this.convertValues(source["Security"], SecurityConfig);
	        this.Export = this.convertValues(source["Export"], ExportConfig);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class DashboardStats {
	    monthly_income: number;
	    processed_count: number;
	    pending_reconcile_count: number;
	    yearly_total: number;
	    income_trend: number;
	    processed_trend: number;
	    reconcile_trend: number;
	    yearly_trend: number;
	
	    static createFrom(source: any = {}) {
	        return new DashboardStats(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.monthly_income = source["monthly_income"];
	        this.processed_count = source["processed_count"];
	        this.pending_reconcile_count = source["pending_reconcile_count"];
	        this.yearly_total = source["yearly_total"];
	        this.income_trend = source["income_trend"];
	        this.processed_trend = source["processed_trend"];
	        this.reconcile_trend = source["reconcile_trend"];
	        this.yearly_trend = source["yearly_trend"];
	    }
	}
	export class QuickAction {
	    title: string;
	    description: string;
	    icon: string;
	    action: string;
	
	    static createFrom(source: any = {}) {
	        return new QuickAction(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.title = source["title"];
	        this.description = source["description"];
	        this.icon = source["icon"];
	        this.action = source["action"];
	    }
	}
	export class SystemAlert {
	    id: number;
	    user_id: number;
	    title: string;
	    message: string;
	    type: string;
	    status: string;
	    source: string;
	    company_id?: number;
	    reference_id: number;
	    // Go type: time
	    created_at: any;
	    // Go type: time
	    resolved_at?: any;
	
	    static createFrom(source: any = {}) {
	        return new SystemAlert(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.user_id = source["user_id"];
	        this.title = source["title"];
	        this.message = source["message"];
	        this.type = source["type"];
	        this.status = source["status"];
	        this.source = source["source"];
	        this.company_id = source["company_id"];
	        this.reference_id = source["reference_id"];
	        this.created_at = this.convertValues(source["created_at"], null);
	        this.resolved_at = this.convertValues(source["resolved_at"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class MonthlyTrend {
	    month: string;
	    income: number;
	    expense: number;
	    balance: number;
	
	    static createFrom(source: any = {}) {
	        return new MonthlyTrend(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.month = source["month"];
	        this.income = source["income"];
	        this.expense = source["expense"];
	        this.balance = source["balance"];
	    }
	}
	export class DashboardSummary {
	    stats: DashboardStats;
	    trend_data: MonthlyTrend[];
	    pending_alerts: SystemAlert[];
	    quick_actions: QuickAction[];
	
	    static createFrom(source: any = {}) {
	        return new DashboardSummary(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.stats = this.convertValues(source["stats"], DashboardStats);
	        this.trend_data = this.convertValues(source["trend_data"], MonthlyTrend);
	        this.pending_alerts = this.convertValues(source["pending_alerts"], SystemAlert);
	        this.quick_actions = this.convertValues(source["quick_actions"], QuickAction);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	
	export class FinancialSummary {
	    total_income: number;
	    total_expense: number;
	    net_balance: number;
	    company_count: number;
	    transaction_count: number;
	
	    static createFrom(source: any = {}) {
	        return new FinancialSummary(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.total_income = source["total_income"];
	        this.total_expense = source["total_expense"];
	        this.net_balance = source["net_balance"];
	        this.company_count = source["company_count"];
	        this.transaction_count = source["transaction_count"];
	    }
	}
	
	
	export class ModelConfig {
	    id: number;
	    userId: number;
	    name: string;
	    type: string;
	    provider: string;
	    apiKey: string;
	    baseUrl: string;
	    modelName: string;
	    temperature: number;
	    maxTokens: number;
	    extraConfig: string;
	    isDefault: boolean;
	    isEnabled: boolean;
	    testPassed: boolean;
	    // Go type: time
	    createdAt: any;
	    // Go type: time
	    updatedAt: any;
	
	    static createFrom(source: any = {}) {
	        return new ModelConfig(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.userId = source["userId"];
	        this.name = source["name"];
	        this.type = source["type"];
	        this.provider = source["provider"];
	        this.apiKey = source["apiKey"];
	        this.baseUrl = source["baseUrl"];
	        this.modelName = source["modelName"];
	        this.temperature = source["temperature"];
	        this.maxTokens = source["maxTokens"];
	        this.extraConfig = source["extraConfig"];
	        this.isDefault = source["isDefault"];
	        this.isEnabled = source["isEnabled"];
	        this.testPassed = source["testPassed"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	        this.updatedAt = this.convertValues(source["updatedAt"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	
	export class OverdueDetail {
	    company_name: string;
	    prepaid_amount: number;
	    consumption_amount: number;
	    overdue_amount: number;
	    reason: string;
	    last_consumption: string;
	
	    static createFrom(source: any = {}) {
	        return new OverdueDetail(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.company_name = source["company_name"];
	        this.prepaid_amount = source["prepaid_amount"];
	        this.consumption_amount = source["consumption_amount"];
	        this.overdue_amount = source["overdue_amount"];
	        this.reason = source["reason"];
	        this.last_consumption = source["last_consumption"];
	    }
	}
	export class Pagination {
	    page: number;
	    pageSize: number;
	    total: number;
	
	    static createFrom(source: any = {}) {
	        return new Pagination(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.page = source["page"];
	        this.pageSize = source["pageSize"];
	        this.total = source["total"];
	    }
	}
	export class ParkingFeeRecord {
	    id: number;
	    user_id: number;
	    company_id?: number;
	    company_name: string;
	    consumption_month: string;
	    consumption_times: number;
	    amount: number;
	    // Go type: time
	    created_at: any;
	    // Go type: time
	    updated_at: any;
	
	    static createFrom(source: any = {}) {
	        return new ParkingFeeRecord(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.user_id = source["user_id"];
	        this.company_id = source["company_id"];
	        this.company_name = source["company_name"];
	        this.consumption_month = source["consumption_month"];
	        this.consumption_times = source["consumption_times"];
	        this.amount = source["amount"];
	        this.created_at = this.convertValues(source["created_at"], null);
	        this.updated_at = this.convertValues(source["updated_at"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class PrepaidParkingRecord {
	    id: number;
	    userId: number;
	    fileId: number;
	    sequenceNo: string;
	    bookingDate: string;
	    companyName: string;
	    companyID?: number;
	    creditAmount: number;
	    details: string;
	    notes: string;
	    referenceNo: string;
	    bookingDateOriginal: string;
	    detailsOriginal: string;
	    // Go type: time
	    updatedAt: any;
	
	    static createFrom(source: any = {}) {
	        return new PrepaidParkingRecord(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.userId = source["userId"];
	        this.fileId = source["fileId"];
	        this.sequenceNo = source["sequenceNo"];
	        this.bookingDate = source["bookingDate"];
	        this.companyName = source["companyName"];
	        this.companyID = source["companyID"];
	        this.creditAmount = source["creditAmount"];
	        this.details = source["details"];
	        this.notes = source["notes"];
	        this.referenceNo = source["referenceNo"];
	        this.bookingDateOriginal = source["bookingDateOriginal"];
	        this.detailsOriginal = source["detailsOriginal"];
	        this.updatedAt = this.convertValues(source["updatedAt"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class PrepaidParkingDetailResponse {
	    record: PrepaidParkingRecord;
	    consumptionDetails: BankTransaction[];
	
	    static createFrom(source: any = {}) {
	        return new PrepaidParkingDetailResponse(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.record = this.convertValues(source["record"], PrepaidParkingRecord);
	        this.consumptionDetails = this.convertValues(source["consumptionDetails"], BankTransaction);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class PrepaidParkingFilter {
	    ConsumptionCompanyID?: number;
	    ConsumptionCompanyName: string;
	    StartDate: string;
	    EndDate: string;
	    Page: number;
	    PageSize: number;
	
	    static createFrom(source: any = {}) {
	        return new PrepaidParkingFilter(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.ConsumptionCompanyID = source["ConsumptionCompanyID"];
	        this.ConsumptionCompanyName = source["ConsumptionCompanyName"];
	        this.StartDate = source["StartDate"];
	        this.EndDate = source["EndDate"];
	        this.Page = source["Page"];
	        this.PageSize = source["PageSize"];
	    }
	}
	export class PrepaidParkingSummary {
	    totalAmount: number;
	    totalCount: number;
	    companySummaries: CompanySummary[];
	
	    static createFrom(source: any = {}) {
	        return new PrepaidParkingSummary(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.totalAmount = source["totalAmount"];
	        this.totalCount = source["totalCount"];
	        this.companySummaries = this.convertValues(source["companySummaries"], CompanySummary);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class PrepaidParkingListResponse {
	    list: PrepaidParkingRecord[];
	    summary: PrepaidParkingSummary;
	    pagination: Pagination;
	
	    static createFrom(source: any = {}) {
	        return new PrepaidParkingListResponse(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.list = this.convertValues(source["list"], PrepaidParkingRecord);
	        this.summary = this.convertValues(source["summary"], PrepaidParkingSummary);
	        this.pagination = this.convertValues(source["pagination"], Pagination);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	
	
	
	export class ReconciliationResult {
	    company: string;
	    prepaid_balance: number;
	    consumption_amount: number;
	    final_balance: number;
	    is_negative: boolean;
	    is_agency: boolean;
	    prepaid_times: number;
	    consumption_times: number;
	
	    static createFrom(source: any = {}) {
	        return new ReconciliationResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.company = source["company"];
	        this.prepaid_balance = source["prepaid_balance"];
	        this.consumption_amount = source["consumption_amount"];
	        this.final_balance = source["final_balance"];
	        this.is_negative = source["is_negative"];
	        this.is_agency = source["is_agency"];
	        this.prepaid_times = source["prepaid_times"];
	        this.consumption_times = source["consumption_times"];
	    }
	}
	export class ReconciliationSnapshot {
	    id: number;
	    user_id: number;
	    year: string;
	    month: string;
	    company: string;
	    prepaid_balance: number;
	    prepaid_times: number;
	    consumption_amount: number;
	    consumption_times: number;
	    final_balance: number;
	    is_negative: boolean;
	    is_agency: boolean;
	    // Go type: time
	    snapshot_time: any;
	    alert_created: boolean;
	    // Go type: time
	    created_at: any;
	    // Go type: time
	    updated_at: any;
	
	    static createFrom(source: any = {}) {
	        return new ReconciliationSnapshot(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.user_id = source["user_id"];
	        this.year = source["year"];
	        this.month = source["month"];
	        this.company = source["company"];
	        this.prepaid_balance = source["prepaid_balance"];
	        this.prepaid_times = source["prepaid_times"];
	        this.consumption_amount = source["consumption_amount"];
	        this.consumption_times = source["consumption_times"];
	        this.final_balance = source["final_balance"];
	        this.is_negative = source["is_negative"];
	        this.is_agency = source["is_agency"];
	        this.snapshot_time = this.convertValues(source["snapshot_time"], null);
	        this.alert_created = source["alert_created"];
	        this.created_at = this.convertValues(source["created_at"], null);
	        this.updated_at = this.convertValues(source["updated_at"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class ReportRequest {
	    year: string;
	    month: string;
	    quarter: string;
	    start_date: string;
	    end_date: string;
	    report_type: string;
	
	    static createFrom(source: any = {}) {
	        return new ReportRequest(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.year = source["year"];
	        this.month = source["month"];
	        this.quarter = source["quarter"];
	        this.start_date = source["start_date"];
	        this.end_date = source["end_date"];
	        this.report_type = source["report_type"];
	    }
	}
	
	export class StatementFile {
	    id: number;
	    userId: number;
	    originalName: string;
	    storagePath: string;
	    md5: string;
	    fileSize: number;
	    fileType: string;
	    status: string;
	    parseError: string;
	    accountNo: string;
	    accountName: string;
	    bankName: string;
	    currency: string;
	    accountType: string;
	    periodStart: string;
	    periodEnd: string;
	    reconciliationPeriod: string;
	    openingBalance: number;
	    debitTotal: number;
	    creditTotal: number;
	    closingBalance: number;
	    recordCount: number;
	    // Go type: time
	    createdAt: any;
	    // Go type: time
	    updatedAt: any;
	    transactions?: BankTransaction[];
	
	    static createFrom(source: any = {}) {
	        return new StatementFile(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.userId = source["userId"];
	        this.originalName = source["originalName"];
	        this.storagePath = source["storagePath"];
	        this.md5 = source["md5"];
	        this.fileSize = source["fileSize"];
	        this.fileType = source["fileType"];
	        this.status = source["status"];
	        this.parseError = source["parseError"];
	        this.accountNo = source["accountNo"];
	        this.accountName = source["accountName"];
	        this.bankName = source["bankName"];
	        this.currency = source["currency"];
	        this.accountType = source["accountType"];
	        this.periodStart = source["periodStart"];
	        this.periodEnd = source["periodEnd"];
	        this.reconciliationPeriod = source["reconciliationPeriod"];
	        this.openingBalance = source["openingBalance"];
	        this.debitTotal = source["debitTotal"];
	        this.creditTotal = source["creditTotal"];
	        this.closingBalance = source["closingBalance"];
	        this.recordCount = source["recordCount"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	        this.updatedAt = this.convertValues(source["updatedAt"], null);
	        this.transactions = this.convertValues(source["transactions"], BankTransaction);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	
	export class TransactionListResponse {
	    transactions: BankTransaction[];
	    total: number;
	
	    static createFrom(source: any = {}) {
	        return new TransactionListResponse(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.transactions = this.convertValues(source["transactions"], BankTransaction);
	        this.total = source["total"];
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}
	export class TrendData {
	    month: string;
	    prepaid: number;
	    consumption: number;
	    balance: number;
	
	    static createFrom(source: any = {}) {
	        return new TrendData(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.month = source["month"];
	        this.prepaid = source["prepaid"];
	        this.consumption = source["consumption"];
	        this.balance = source["balance"];
	    }
	}
	
	export class User {
	    id: number;
	    username: string;
	    name: string;
	    role: string;
	    // Go type: time
	    createdAt: any;
	    // Go type: time
	    updatedAt: any;
	
	    static createFrom(source: any = {}) {
	        return new User(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.id = source["id"];
	        this.username = source["username"];
	        this.name = source["name"];
	        this.role = source["role"];
	        this.createdAt = this.convertValues(source["createdAt"], null);
	        this.updatedAt = this.convertValues(source["updatedAt"], null);
	    }
	
		convertValues(a: any, classs: any, asMap: boolean = false): any {
		    if (!a) {
		        return a;
		    }
		    if (a.slice && a.map) {
		        return (a as any[]).map(elem => this.convertValues(elem, classs));
		    } else if ("object" === typeof a) {
		        if (asMap) {
		            for (const key of Object.keys(a)) {
		                a[key] = new classs(a[key]);
		            }
		            return a;
		        }
		        return new classs(a);
		    }
		    return a;
		}
	}

}

export namespace services {
	
	export class CreateFeeRequest {
	    company_name: string;
	    consumption_month: string;
	    consumption_times: number;
	    amount: number;
	
	    static createFrom(source: any = {}) {
	        return new CreateFeeRequest(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.company_name = source["company_name"];
	        this.consumption_month = source["consumption_month"];
	        this.consumption_times = source["consumption_times"];
	        this.amount = source["amount"];
	    }
	}
	export class TransactionFilters {
	    StartDate: string;
	    EndDate: string;
	    TransactionType: string;
	    MinAmount: number;
	    MaxAmount: number;
	    Search: string;
	    SortBy: string;
	    SortOrder: string;
	    Page: number;
	    PageSize: number;
	
	    static createFrom(source: any = {}) {
	        return new TransactionFilters(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.StartDate = source["StartDate"];
	        this.EndDate = source["EndDate"];
	        this.TransactionType = source["TransactionType"];
	        this.MinAmount = source["MinAmount"];
	        this.MaxAmount = source["MaxAmount"];
	        this.Search = source["Search"];
	        this.SortBy = source["SortBy"];
	        this.SortOrder = source["SortOrder"];
	        this.Page = source["Page"];
	        this.PageSize = source["PageSize"];
	    }
	}
	export class ValidationResult {
	    IsValid: boolean;
	    Errors: string[];
	    Warnings: string[];
	
	    static createFrom(source: any = {}) {
	        return new ValidationResult(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.IsValid = source["IsValid"];
	        this.Errors = source["Errors"];
	        this.Warnings = source["Warnings"];
	    }
	}

}

