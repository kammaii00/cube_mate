// 가격 조회 테스트: 가격을 받으면 그대로, 못 받으면 이유 코드를 돌려준다
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchPrice, registerStore, type Store } from '../src/paid/purchase';

// price만 바꾼 시험용 스토어를 끼운다
function useStore(price: Store['price']): void {
  registerStore({ price, buy: async () => 'fail', restore: async () => false });
}

afterEach(() => vi.useRealTimers());

describe('fetchPrice', () => {
  it('가격을 받으면 그대로 돌려준다', async () => {
    useStore(async () => '₩19,900');
    expect(await fetchPrice()).toEqual({ price: '₩19,900', code: '' });
  });

  it('스토어 오류 코드를 그대로 알려 준다', async () => {
    useStore(() => Promise.reject(Object.assign(new Error('Product not found'), { code: 'PRODUCT_NOT_FOUND' })));
    expect(await fetchPrice()).toEqual({ price: null, code: 'PRODUCT_NOT_FOUND' });
  });

  it('코드가 없는 오류는 UNKNOWN, 빈 가격은 NO_PRICE', async () => {
    useStore(() => Promise.reject(new Error('?')));
    expect((await fetchPrice()).code).toBe('UNKNOWN');
    useStore(async () => null);
    expect((await fetchPrice()).code).toBe('NO_PRICE');
  });

  it('답이 없으면 TIMEOUT', async () => {
    vi.useFakeTimers();
    useStore(() => new Promise(() => {}));
    const result = fetchPrice();
    await vi.advanceTimersByTimeAsync(15000);
    expect(await result).toEqual({ price: null, code: 'TIMEOUT' });
  });
});
