import { BASE_PATH } from "@/lib/basePath";
import { loggedFetch } from "@/lib/logger";
import {
  IConvertResult,
  IApiError,
  ICurrencyInfo,
} from "@/interfaces/currency.interface";

class CurrencyService {
  // The app is served under a sub-path, so API calls must carry it too.
  private readonly basePath = `${BASE_PATH}/api`;

  async convert(
    from: string,
    to: string,
    amount: string,
    date?: string
  ): Promise<IConvertResult> {
    const params = new URLSearchParams({ from, to, amount });
    if (date) {
      params.append("date", date);
    }

    const res = await loggedFetch("client:GET /api/convert", `${this.basePath}/convert?${params.toString()}`);

    if (!res.ok) {
      const errorData = (await res.json()) as IApiError;
      throw new Error(errorData.error || "Failed to convert currency");
    }

    return res.json() as Promise<IConvertResult>;
  }

  async getSymbols(): Promise<ICurrencyInfo[]> {
    const res = await loggedFetch("client:GET /api/symbols", `${this.basePath}/symbols`);

    if (!res.ok) {
      const errorData = (await res.json()) as IApiError;
      throw new Error(errorData.error || "Failed to fetch currencies");
    }

    const data = (await res.json()) as { symbols: Record<string, string> };

    return Object.entries(data.symbols).map(([code, name]) => ({
      code,
      name,
    }));
  }
}

export const currencyService = new CurrencyService();