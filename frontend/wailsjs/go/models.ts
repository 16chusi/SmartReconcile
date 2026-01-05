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

