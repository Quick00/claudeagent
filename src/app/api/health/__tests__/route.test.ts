import { GET } from '@/app/api/health/route';
import { config } from '@/proxy';
import { prisma } from '@/lib/prisma';

jest.mock('next-auth/jwt', () => ({ getToken: jest.fn() }));
jest.mock('@/lib/prisma', () => ({ prisma: { $queryRaw: jest.fn() } }));
const mockQuery = prisma.$queryRaw as unknown as jest.Mock;

const runsProxy = (path: string) => new RegExp(`^${config.matcher[0]}$`).test(path);

describe('GET /api/health', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns 200 when the database answers', async () => {
    mockQuery.mockResolvedValue([{ '?column?': 1 }]);
    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(await res.json()).toEqual({ status: 'ok', database: 'ok' });
  });

  it('returns 503 without leaking the error when the database is down', async () => {
    mockQuery.mockRejectedValue(new Error('connect ECONNREFUSED 10.0.0.5:5432'));
    const res = await GET();
    expect(res.status).toBe(503);
    const body = await res.json();
    expect(body).toEqual({ status: 'error', database: 'error' });
    expect(JSON.stringify(body)).not.toContain('ECONNREFUSED');
  });

  it('is reachable without a session', () => {
    expect(runsProxy('/api/health')).toBe(false);
  });
});
