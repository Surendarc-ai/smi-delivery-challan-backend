import { Router } from 'express';
import Item from '../models/Item.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
router.use(authMiddleware);

function escapeRegex(ch) {
  return ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function findDuplicateItem(description, excludeId = null) {
  const compact = String(description || '').replace(/\s+/g, '');
  if (!compact) return null;
  const pattern = `^\\s*${[...compact].map(escapeRegex).join('\\s*')}\\s*$`;
  const query = { description: new RegExp(pattern, 'i') };
  if (excludeId) query._id = { $ne: excludeId };
  return Item.findOne(query).lean();
}

function spaceInsensitivePattern(search) {
  const compact = String(search || '').replace(/\s+/g, '');
  if (!compact) return null;
  return [...compact].map(escapeRegex).join('\\s*');
}

router.get('/', async (req, res) => {
  try {
    const search = String(req.query.search || '').trim();
    const flexible = spaceInsensitivePattern(search);
    const filter = flexible
      ? {
          $or: [
            { description: new RegExp(flexible, 'i') },
            { hsnCode: new RegExp(flexible, 'i') },
          ],
        }
      : {};

    const hasLimit = req.query.limit != null && req.query.limit !== '';
    if (hasLimit) {
      const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 30, 1), 100);
      const skip = Math.max(parseInt(req.query.skip, 10) || 0, 0);
      const [items, total] = await Promise.all([
        Item.find(filter).sort({ description: 1 }).skip(skip).limit(limit),
        Item.countDocuments(filter),
      ]);
      return res.json({
        items,
        total,
        skip,
        limit,
        hasMore: skip + items.length < total,
      });
    }

    const items = await Item.find(filter).sort({ description: 1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { description, unit, hsnCode, rate } = req.body;
    if (!description?.trim()) return res.status(400).json({ error: 'Description is required' });
    const existing = await findDuplicateItem(description);
    if (existing) {
      return res.status(409).json({
        error: `Item already exists as "${existing.description}"`,
      });
    }
    const item = await Item.create({
      description: description.trim(),
      hsnCode: String(hsnCode || '').trim(),
      unit: unit || 'Nos',
      rate: Number(rate) || 0,
    });
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const updates = {};
    if (req.body.description != null) {
      const desc = String(req.body.description).trim();
      if (!desc) return res.status(400).json({ error: 'Description is required' });
      const existing = await findDuplicateItem(desc, req.params.id);
      if (existing) {
        return res.status(409).json({
          error: `Item already exists as "${existing.description}"`,
        });
      }
      updates.description = desc;
    }
    if (req.body.hsnCode != null) updates.hsnCode = String(req.body.hsnCode).trim();
    if (req.body.unit != null) updates.unit = req.body.unit;
    if (req.body.rate != null) updates.rate = Number(req.body.rate) || 0;
    const item = await Item.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!item) return res.status(404).json({ error: 'Item not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const item = await Item.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ error: 'Item not found' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
