UPDATE characters SET data = json_set(data, '$.adminCode', '') WHERE COALESCE(json_extract(data, '$.adminCode'), '') != '';
