function pick(source, keys) {
  return Object.fromEntries(
    keys
      .filter((key) => Object.hasOwn(source, key))
      .map((key) => [key, source[key]]),
  )
}

function getDetailFields(body, keys) {
  const nested = body.details && typeof body.details === 'object' && !Array.isArray(body.details)
    ? body.details
    : {}
  const combined = { ...body, ...nested }

  return pick(combined, keys)
}

function createCrudController({
  Model,
  fields,
  relatedModel,
  relatedField,
  detailFields = [],
}) {
  async function serialize(record) {
    const result = record.toObject()

    if (relatedModel) {
      result.details = await relatedModel.findOne({ [relatedField]: record._id }).lean()
    }

    return result
  }

  async function list(req, res, next) {
    try {
      const records = await Model.find().sort({ created: -1 })
      res.json(await Promise.all(records.map(serialize)))
    } catch (error) {
      next(error)
    }
  }

  async function create(req, res, next) {
    const body = req.body ?? {}
    let record

    try {
      record = new Model(pick(body, fields))
      await record.save()

      const details = getDetailFields(body, detailFields)
      if (relatedModel && Object.keys(details).length > 0) {
        await new relatedModel({ [relatedField]: record._id, ...details }).save()
      }

      res.status(201).json(await serialize(record))
    } catch (error) {
      if (record?._id) {
        try {
          if (relatedModel) {
            await relatedModel.deleteOne({ [relatedField]: record._id })
          }
          await Model.deleteOne({ _id: record._id })
        } catch (cleanupError) {
          console.error('Unable to remove a partially created record:', cleanupError)
        }
      }
      next(error)
    }
  }

  async function read(req, res, next) {
    try {
      const record = await Model.findById(req.params.id)
      if (!record) return res.status(404).json({ error: 'Record not found.' })

      res.json(await serialize(record))
    } catch (error) {
      next(error)
    }
  }

  async function update(req, res, next) {
    try {
      const record = await Model.findById(req.params.id)
      if (!record) return res.status(404).json({ error: 'Record not found.' })

      Object.assign(record, pick(req.body ?? {}, fields))
      await record.save()

      const details = getDetailFields(req.body ?? {}, detailFields)
      if (relatedModel && Object.keys(details).length > 0) {
        await relatedModel.findOneAndUpdate(
          { [relatedField]: record._id },
          { $set: details, $setOnInsert: { [relatedField]: record._id } },
          { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
        )
      }

      res.json(await serialize(record))
    } catch (error) {
      next(error)
    }
  }

  async function remove(req, res, next) {
    try {
      const record = await Model.findById(req.params.id)
      if (!record) return res.status(404).json({ error: 'Record not found.' })

      await record.deleteOne()
      if (relatedModel) {
        await relatedModel.deleteOne({ [relatedField]: record._id })
      }

      res.json({ message: 'Record deleted successfully.', id: record.id })
    } catch (error) {
      next(error)
    }
  }

  async function removeAll(req, res, next) {
    try {
      const result = await Model.deleteMany({})
      if (relatedModel) await relatedModel.deleteMany({})
      res.json({ message: 'Records deleted successfully.', deletedCount: result.deletedCount })
    } catch (error) {
      next(error)
    }
  }

  return { list, create, read, update, remove, removeAll }
}

export default createCrudController
