import { serve } from '../scripts/commerce.mjs';
export default function handler(req,res) {
  return serve('download',req,res);
}
