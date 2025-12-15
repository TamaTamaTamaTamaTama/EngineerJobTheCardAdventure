import { Keyword } from "../Components/Types/keyword.types";

export interface IKeywordService {
    fetchKeywords(): Promise<Keyword[]>;
}


