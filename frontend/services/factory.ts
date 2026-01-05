import {
  IAuthService, IDashboardService, IStatementService, IFileService,
  ITransactionService, IBillingService, ICompanyService, IReportService,
  IAlertService, IConfigService, IModelConfigService
} from './interfaces';

import * as MockServices from './mock';
import * as ImplServices from './impl';

// Configuration: Switch to real backend implementation
const USE_MOCK = false;
// const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true' || import.meta.env.DEV;

class ServiceFactory {
  get auth(): IAuthService {
    return USE_MOCK ? new MockServices.MockAuthService() : new ImplServices.AuthServiceImpl();
  }

  get dashboard(): IDashboardService {
    return USE_MOCK ? new MockServices.MockDashboardService() : new ImplServices.DashboardServiceImpl();
  }

  get statement(): IStatementService {
    return USE_MOCK ? new MockServices.MockStatementService() : new ImplServices.StatementServiceImpl();
  }

  get file(): IFileService {
    return USE_MOCK ? new MockServices.MockFileService() : new ImplServices.FileServiceImpl();
  }

  get transaction(): ITransactionService {
    return USE_MOCK ? new MockServices.MockTransactionService() : new ImplServices.TransactionServiceImpl();
  }

  get billing(): IBillingService {
    return USE_MOCK ? new MockServices.MockBillingService() : new ImplServices.BillingServiceImpl();
  }

  get company(): ICompanyService {
    return USE_MOCK ? new MockServices.MockCompanyService() : new ImplServices.CompanyServiceImpl();
  }

  get report(): IReportService {
    return USE_MOCK ? new MockServices.MockReportService() : new ImplServices.ReportServiceImpl();
  }

  get alert(): IAlertService {
    return USE_MOCK ? new MockServices.MockAlertService() : new ImplServices.AlertServiceImpl();
  }

  get config(): IConfigService {
    return USE_MOCK ? new MockServices.MockConfigService() : new ImplServices.ConfigServiceImpl();
  }

  get modelConfig(): IModelConfigService {
    return USE_MOCK ? new MockServices.MockModelConfigService() : new ImplServices.ModelConfigServiceImpl();
  }
}

export const services = new ServiceFactory();
