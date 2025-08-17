import json
import re
import jieba


def jieba_cut(text, cut_all=False):
    return jieba.lcut(text, cut_all)


stop_words = [
    "_", ".", ",", "http", "https", ":", "com", "www", "/", "，", " ", "{", "}", "-", "?", "|"
]

# 读取隐私词典
privacy_path = "config/privacy/privacy.json"
with open(privacy_path, "r", encoding="utf-8") as f:
    privacy_dict = json.load(f)

similarity_methods = ["cosine", "l2", "dice", "overlap", "contain"]


def get_word_type(description, method, threshold, tokenizer=False):
    phrases = get_formatted_statement(description) if tokenizer else [description]
    res = []
    for phrase in phrases:
        if len(phrase) <= 1:
            continue
        done = False
        for item in privacy_dict:
            for category in item["value"]:
                except_flag = False
                if "except_word" in category:
                    for except_word in category["except_word"]:
                        if except_word in phrase:
                            except_flag = True
                if not except_flag:
                    for word in category["words_set"]:
                        simi = get_string_similarity(phrase, word, method)
                        if simi >= threshold and not done:
                            if tokenizer:
                                done = True
                            res.append({
                                "type": category["category_zh"],
                                "text": phrase,
                                "word": word,
                                "simi": simi,
                                "method": method
                            })
    return res


def has_chinese(description):
    for char in description:
        if re.search(r'[\u4e00-\u9fa5]', char):
            return True
    return False


def get_formatted_statement(description):
    res = []
    words = jieba_cut(description, True)
    en = []
    for w in words:
        if w not in stop_words:
            if has_chinese(w):
                res.append(w)
            else:
                en.append(w)
    for e in en:
        end = 0
        counter = 0
        en_res = []
        for i, char in enumerate(e):
            if char.isupper():
                counter += 1
                if end:
                    en_res.append(e[end:i])
                end = i
        en_res.append(e[end:])
        if counter == len(e):
            en_res = [e]
        for r in en_res:
            res.append(r.lower())
    return res


def get_string_similarity(s1, s2, method):
    if method in ["cosine", "l2"]:
        return get_vector_distance(s1, s2, method)
    elif method == "dice":
        return get_dice_distance(s1, s2)
    elif method == "overlap":
        return get_overlap_coefficient_distance(s1, s2)
    elif method == "contain":
        return contain_match(s1, s2)


def get_vector_distance(s1, s2, method):
    s1_format = get_formatted_statement(s1)
    s2_format = get_formatted_statement(s2)
    token_space = list(set(s1_format + s2_format))
    s1_vec = []
    s2_vec = []
    for token in token_space:
        s1_token_count = s1_format.count(token)
        s2_token_count = s2_format.count(token)
        s1_vec.append(s1_token_count)
        s2_vec.append(s2_token_count)

    if method == "cosine":
        molecular = sum(x * y for x, y in zip(s1_vec, s2_vec))
        denominator_x = sum(x * x for x in s1_vec)
        denominator_y = sum(y * y for y in s2_vec)
        return molecular / (denominator_x * denominator_y) ** 0.5
    elif method == "l2":
        l2 = sum((x - y) ** 2 for x, y in zip(s1_vec, s2_vec))
        l2_base = sum(max(x, y) ** 2 for x, y in zip(s1_vec, s2_vec))
        return 1 - (l2 / l2_base) ** 0.5


def get_dice_distance(s1, s2):
    return 2 * get_common_character_count(s1, s2) / (len(s1) + len(s2))


def get_common_character_count(s1, s2):
    count = 0
    for s1_char in s1:
        if s1_char in s2:
            count += 1
    return count


def get_overlap_coefficient_distance(s1, s2):
    if len(s1) > len(s2):
        s1, s2 = s2, s1
    length = len(s1)
    for j in range(length, 0, -1):
        for i in range(length - j + 1):
            result = s1[i:i + j]
            if result in s2 and len(result) > 1:
                return len(result) / min(len(s1), len(s2))
    return 0


def contain_match(s1, s2):
    return 1 if s2 in s1 or s1 in s2 else 0


def test(method, threshold, ltp=False):
    print("CurrentTest", method, threshold)
    all_sub_label = get_all_sub_type()
    a_pre = a_rec = a_acc = a_f1 = sen_num = 0
    if not ltp:
        label_data_path = "D:/WORK/2021/MPDF/baseline/pp/v3/label_part1.json"
        with open(label_data_path, "r", encoding="utf-8") as f:
            label_data = json.load(f)
        for mp in label_data:
            for sen in mp["sentences"]:
                print(sen["text"])
                res = get_word_type(sen["text"], method, threshold, False)
                tp = list({r["type"] for r in res})
                label_tp = []
                for p in sen["pairs"]:
                    label_tp.extend(p["type"])
                label_tp = list(set(label_tp))
                print("tp", tp)
                print("ltp", label_tp, trans_type_str_to_category(label_tp))
                if label_tp:
                    ans = compare(tp, trans_type_str_to_category(label_tp), all_sub_label)
                    print(ans)
                    print("---------------")
                    a_pre += ans[0]
                    a_rec += ans[1]
                    a_acc += ans[2]
                    a_f1 += ans[3]
                    sen_num += 1
        print("ALL-pre", a_pre / sen_num)
        print("ALL-rec", a_rec / sen_num)
        print("ALL-acc", a_acc / sen_num)
        print("ALL-f1", a_f1 / sen_num)
        return [a_pre / sen_num, a_rec / sen_num, a_acc / sen_num, a_f1 / sen_num]
    else:
        ltp_data_path = "D:/WORK/2022/论文相关/ASE/data/extracted_data_test.json"
        with open(ltp_data_path, "r", encoding="utf-8") as f:
            ltp_label_data = json.load(f)
        for mp in ltp_label_data:
            for r in mp["res"]:
                print(r["label"]["text"])
                tp = []
                label_tp = []
                for ltp in r["ltp_result"]["ltp_res"]:
                    text = ltp["seg"]
                    text_tp = get_word_type(text, method, threshold, False)
                    print("<SEG>", text)
                    tp.extend([t["type"] for t in text_tp])
                tp = list(set(tp))
                for p in r["label"]["pairs"]:
                    label_tp.extend(p["type"])
                label_tp = list(set(label_tp))
                print("tp", tp)
                print("ltp", label_tp, trans_type_str_to_category(label_tp))
                if label_tp:
                    ans = compare(tp, trans_type_str_to_category(label_tp), all_sub_label)
                    print(ans)
                    print("---------------")
                    a_pre += ans[0]
                    a_rec += ans[1]
                    a_acc += ans[2]
                    a_f1 += ans[3]
                    sen_num += 1
        print("ALL-pre", a_pre / sen_num)
        print("ALL-rec", a_rec / sen_num)
        print("ALL-acc", a_acc / sen_num)
        print("ALL-f1", a_f1 / sen_num)
        print("Sen Num", sen_num)
        return [a_pre / sen_num, a_rec / sen_num, a_acc / sen_num, a_f1 / sen_num]


def trans_type_str_to_category(type_list):
    res = []
    for tp_str in type_list:
        for k in privacy_dict:
            for category in k["value"]:
                for w in category["words_set"]:
                    if (tp_str in category["words_set"] or w in tp_str) and category["category_zh"] not in res:
                        res.append(category["category_zh"])
    return res


def compare(base_label, test_label, all_label):
    tp = sum(1 for i in base_label if i in test_label)
    fp = sum(1 for i in test_label if i not in base_label)
    fn = sum(1 for i in base_label if i not in test_label)
    tn = sum(1 for i in all_label if i not in test_label and i not in base_label)
    pre = tp / (tp + fp) if tp + fp > 0 else 0
    rec = tp / (tp + fn) if tp + fn > 0 else 0
    acc = (tp + tn) / (tp + tn + fp + fn)
    f1 = 2 * pre * rec / (pre + rec) if pre > 0 and rec > 0 else 0
    return [pre, rec, acc, f1]


def get_all_sub_type():
    sub_type_dict = []
    for item in privacy_dict:
        for category in item["value"]:
            if category["category_zh"] not in sub_type_dict:
                sub_type_dict.append(category["category_zh"])
    return sub_type_dict


if __name__ == "__main__":
    print("Module loaded.")
