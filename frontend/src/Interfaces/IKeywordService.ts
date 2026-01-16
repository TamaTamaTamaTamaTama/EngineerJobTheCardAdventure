import { Keyword } from "../Components/DTOs/keyword.types";

export interface IKeywordService {
    fetchKeywords(): Promise<Keyword[]>;
}


