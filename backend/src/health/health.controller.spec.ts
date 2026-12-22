import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { DatabaseService } from '../database/database.service';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  let controller: HealthController;
  let database: { $queryRaw: jest.Mock };
  let config: { get: jest.Mock };

  beforeEach(async () => {
    database = { $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]) };
    config = { get: jest.fn().mockReturnValue('postgresql://localhost/dalma') };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        { provide: DatabaseService, useValue: database },
        { provide: ConfigService, useValue: config },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  it('returns the backend liveness status without querying dependencies', () => {
    expect(controller.getHealth()).toEqual({
      status: 'ok',
      service: 'dalma-backend',
    });
    expect(database.$queryRaw).not.toHaveBeenCalled();
  });

  it('returns ready when the database query succeeds', async () => {
    await expect(controller.getReadiness()).resolves.toEqual({
      status: 'ready',
      service: 'dalma-backend',
      checks: { database: 'ok' },
    });
    expect(database.$queryRaw).toHaveBeenCalledTimes(1);
  });

  it('returns service unavailable when the database is not configured', async () => {
    config.get.mockReturnValue('');
    await expect(controller.getReadiness()).rejects.toMatchObject({
      status: 503,
      response: {
        status: 'not_ready',
        checks: { database: 'not_configured' },
      },
    });
    expect(database.$queryRaw).not.toHaveBeenCalled();
  });

  it('returns service unavailable when the database cannot be reached', async () => {
    database.$queryRaw.mockRejectedValue(new Error('connection refused'));
    await expect(controller.getReadiness()).rejects.toMatchObject({
      status: 503,
      response: {
        status: 'not_ready',
        checks: { database: 'unavailable' },
      },
    });
  });
});
