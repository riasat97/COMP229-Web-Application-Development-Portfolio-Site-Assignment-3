import Contact from '../models/contact.model.js'
import ContactDetails from '../models/contact-details.model.js'
import createCrudController from './crud.controller.js'

export default createCrudController({
  Model: Contact,
  fields: ['firstname', 'lastname', 'email'],
  relatedModel: ContactDetails,
  relatedField: 'contact',
  detailFields: ['phone', 'message'],
})
