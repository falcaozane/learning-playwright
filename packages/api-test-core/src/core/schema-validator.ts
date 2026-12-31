import fs from 'node:fs';
import path from 'node:path';
import AjvModule from 'ajv';
import addFormatsModule from 'ajv-formats';

const Ajv = AjvModule.default ?? AjvModule;
const addFormats = (addFormatsModule.default ?? addFormatsModule) as typeof addFormatsModule.default;

const schemaPath = path.resolve(
  import.meta.dirname,
  '../../schemas/item-response.schema.json',
);
const itemSchema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

export const validateItemResponse = ajv.compile(itemSchema);
