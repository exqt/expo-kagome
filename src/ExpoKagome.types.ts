export type UniDicFeatureDetails = {
  "c_type": string,
  "c_form": string,
  "l_form": string,
  "lemma": string,
  "orth": string,
  "pron": string,
  "orth_base": string,
  "pron_base": string,
  "goshu": string,
  "i_type": string,
  "i_form": string,
  "f_type": string,
  "f_form": string,
};

export type Token = {
  "word_id": number,
  "word_type": string,
  "word_position": number,
  "features": string[],
  "feature_details": UniDicFeatureDetails,
  "feature_schema": "unidic-mecab-2.1.2_src",
  "dictionary": "uni3" | "uni",
  "surface_form": string,
  "pos": string[],
  "base_form": string,
  "reading": string,
  "pronunciation": string,
};
export type AnalyzeMode = 'normal' | 'search' | 'extend';
