import {
  IAuthService, IDashboardService, IStatementService, IStatementFileService,
  ITransactionService, IBillingService, ICompanyService, IReportService,
  IAlertService, IConfigService, IModelConfigService, IPrepaidParkingService,
  IParkingFeeService, IReconciliationService
} from './interfaces';

import * as ImplServices from './impl';

// Configuration: Switch to real backend implementation
const USE_MOCK = false;

class ServiceFactory {
  get auth(): IAuthService {
    return new ImplServices.AuthServiceImpl();
  }

  get dashboard(): IDashboardService {
    return new ImplServices.DashboardServiceImpl();
  }

  get statement(): IStatementService {
    return new ImplServices.StatementServiceImpl();
  }

  // 对账单文件服务
  get statementFile(): IStatementFileService {
    return new ImplServices.StatementFileServiceImpl();
  }

  get transaction(): ITransactionService {
    return new ImplServices.TransactionServiceImpl();
  }

  get billing(): IBillingService {
    return new ImplServices.BillingServiceImpl();
  }

  get company(): ICompanyService {
    return new ImplServices.CompanyServiceImpl();
  }

  get report(): IReportService {
    return new ImplServices.ReportServiceImpl();
  }

  get alert(): IAlertService {
    return new ImplServices.AlertServiceImpl();
  }

  get config(): IConfigService {
    return new ImplServices.ConfigServiceImpl();
  }

  get modelConfig(): IModelConfigService {
    return new ImplServices.ModelConfigServiceImpl();
  }

  get prepaidParking(): IPrepaidParkingService {
    return new ImplServices.PrepaidParkingServiceImpl();
  }

  get parkingFee(): IParkingFeeService {
    return new ImplServices.ParkingFeeServiceImpl();
  }

  get reconciliation(): IReconciliationService {
    return new ImplServices.ReconciliationService();
  }
}

export const services = new ServiceFactory();
