package kagome

import (
	"bytes"
	"encoding/json"

	uni "github.com/ikawaha/kagome-dict/uni"
	"github.com/ikawaha/kagome/v2/tokenizer"
)

const (
	dictionaryName = "uni"
	featureSchema  = "unidic-mecab-2.1.2_src"
)

func igOK(s string, _ bool) string {
	return s
}

func getFeature(features []string, index int) string {
	if index < 0 || index >= len(features) {
		return ""
	}
	return features[index]
}

func getFeatureDetails(features []string) map[string]interface{} {
	return map[string]interface{}{
		"c_type":    getFeature(features, 4),
		"c_form":    getFeature(features, 5),
		"l_form":    getFeature(features, 6),
		"lemma":     getFeature(features, 7),
		"orth":      getFeature(features, 8),
		"pron":      getFeature(features, 9),
		"orth_base": getFeature(features, 10),
		"pron_base": getFeature(features, 11),
		"goshu":     getFeature(features, 12),
		"i_type":    getFeature(features, 13),
		"i_form":    getFeature(features, 14),
		"f_type":    getFeature(features, 15),
		"f_form":    getFeature(features, 16),
	}
}

func getJsonString(v any) string {
	jsonBytes, err := json.Marshal(v)
	if err != nil {
		return ""
	}
	jsonString := string(jsonBytes)
	return jsonString
}

func Wakati(text string) string {
	t, err := tokenizer.New(uni.Dict(), tokenizer.OmitBosEos())
	if err != nil {
		return ""
	}
	seg := t.Wakati(text)

	result := getJsonString(seg)

	return result
}

func Tokenize(text string) string {
	if len(text) == 0 {
		return ""
	}

	t, err := tokenizer.New(uni.Dict(), tokenizer.OmitBosEos())
	if err != nil {
		return ""
	}
	var ret []interface{}
	tokens := t.Tokenize(text)
	for _, v := range tokens {
		features := v.Features()
		//fmt.Printf("%s\t%+v%v\n", v.Surface, v.POS(), strings.Join(v.Features(), ","))
		ret = append(ret, map[string]interface{}{
			"word_id":         v.ID,
			"word_type":       v.Class.String(),
			"word_position":   v.Start,
			"features":        features,
			"feature_details": getFeatureDetails(features),
			"feature_schema":  featureSchema,
			"dictionary":      dictionaryName,
			"surface_form":    v.Surface,
			"pos":             v.POS(),
			"base_form":       igOK(v.BaseForm()),
			"reading":         igOK(v.Reading()),
			"pronunciation":   igOK(v.Pronunciation()),
		})
	}
	result := getJsonString(ret)
	return result
}

func Analyze(text string, mode int) string {
	if len(text) == 0 {
		return ""
	}
	t, err := tokenizer.New(uni.Dict(), tokenizer.OmitBosEos())
	if err != nil {
		return ""
	}
	var ret []interface{}
	tokens := t.Analyze(text, tokenizer.TokenizeMode(mode))
	for _, v := range tokens {
		features := v.Features()
		//fmt.Printf("%s\t%+v%v\n", v.Surface, v.POS(), strings.Join(v.Features(), ","))
		ret = append(ret, map[string]interface{}{
			"word_id":         v.ID,
			"word_type":       v.Class.String(),
			"word_position":   v.Start,
			"features":        features,
			"feature_details": getFeatureDetails(features),
			"feature_schema":  featureSchema,
			"dictionary":      dictionaryName,
			"surface_form":    v.Surface,
			"pos":             v.POS(),
			"base_form":       igOK(v.BaseForm()),
			"reading":         igOK(v.Reading()),
			"pronunciation":   igOK(v.Pronunciation()),
		})
	}
	result := getJsonString(ret)
	return result
}

func Graph(text string, mode int) string {
	if len(text) == 0 {
		return ""
	}
	t, err := tokenizer.New(uni.Dict(), tokenizer.OmitBosEos())
	if err != nil {
		return ""
	}

	var buf bytes.Buffer
	t.AnalyzeGraph(&buf, text, tokenizer.TokenizeMode(mode))
	return buf.String()
}
