import { Keyword } from "../Components/Types/keyword.types";
import {IKeywordService} from "../Interfaces/IKeywordService";

export class KeywordService implements IKeywordService {
    private baseUrl = '/api/keyword';
    async fetchKeywords(): Promise<Keyword[]> {
        const url = `${this.baseUrl}`;
        try {
            const resp = await fetch(url, { credentials: 'include' });
            if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
            const data = await resp.json();
            const list: Keyword[] = data?.keywords ?? data?.Keywords ?? [];
            return list || [];
        } catch (e) {
            console.error('Failed to fetch keywords', e);
            return [];
        }   
    }
}

export const keywordServiceInstance = new KeywordService();