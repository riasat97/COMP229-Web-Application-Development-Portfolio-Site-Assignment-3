import Qualification from '../models/qualification.model.js'
import QualificationDetails from '../models/qualification-details.model.js'
import createCrudController from './crud.controller.js'

export default createCrudController({
  Model: Qualification,
  fields: ['title', 'firstname', 'lastname', 'email', 'completion', 'description'],
  relatedModel: QualificationDetails,
  relatedField: 'qualification',
  detailFields: ['dateLabel', 'institution', 'icon'],
})
