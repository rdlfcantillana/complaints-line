import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidEmail,
  isValidCi,
  validatePassword,
  validateLoginForm,
  validateRegisterForm,
  validateForgotPasswordForm,
  validateComplaintForm,
  validateProfileForm,
  validateChangePasswordForm,
  validateRatingForm,
  validateMessageForm,
  hasErrors,
} from '../src/lib/validation.js';

test('isValidEmail acepta correos válidos y trim/espacios', () => {
  assert.equal(isValidEmail('ana@example.com'), true);
  assert.equal(isValidEmail('  Ana@Example.com  '), true);
  assert.equal(isValidEmail(''), false);
  assert.equal(isValidEmail('   '), false);
  assert.equal(isValidEmail('ana@'), false);
  assert.equal(isValidEmail('ana@example'), false);
  assert.equal(isValidEmail('ana example@test.com'), false);
  assert.equal(isValidEmail(null), false);
});

test('isValidCi acepta entre 5 y 10 dígitos sin letras ni puntos', () => {
  assert.equal(isValidCi('1234'), false);
  assert.equal(isValidCi('12345'), true);
  assert.equal(isValidCi('1234567890'), true);
  assert.equal(isValidCi('12345678901'), false);
  assert.equal(isValidCi('12.345.678'), false);
  assert.equal(isValidCi('12a45'), false);
  assert.equal(isValidCi('  12345  '), true);
  assert.equal(isValidCi(''), false);
});

test('validatePassword exige 8+, mayúscula, minúscula, dígito y símbolo', () => {
  assert.equal(typeof validatePassword('Abc1234'), 'string');
  assert.equal(typeof validatePassword('abc12345!'), 'string');
  assert.equal(typeof validatePassword('Abcdefgh!'), 'string');
  assert.equal(typeof validatePassword('ABCDEFGH1!'), 'string');
  assert.equal(typeof validatePassword('Abcdefgh1'), 'string');
  assert.equal(typeof validatePassword('Ab1!'), 'string');
  assert.equal(typeof validatePassword(''), 'string');
  assert.equal(validatePassword('Abc12345!'), null);
  assert.equal(validatePassword('Abc12345! '), null);
});

test('validateLoginForm valida campos vacíos', () => {
  const empty = validateLoginForm({ identifier: '   ', password: '' });
  assert.equal(empty.identifier, 'Ingresa tu cédula o correo.');
  assert.equal(empty.password, 'Ingresa tu contraseña.');

  assert.deepEqual(
    validateLoginForm({ identifier: 'ana@example.com', password: 'x' }),
    {}
  );
});

test('validateRegisterForm devuelve mensajes exactos por campo', () => {
  const errors = validateRegisterForm({
    name: '  ',
    lastname: '',
    ci: '1234',
    email: 'invalido',
    password: 'Abc1234',
    confirmPassword: '',
  });
  assert.equal(errors.name, 'Ingresa tu nombre.');
  assert.equal(errors.lastname, 'Ingresa tu apellido.');
  assert.equal(errors.ci, 'La cédula debe tener entre 5 y 10 dígitos numéricos.');
  assert.equal(errors.email, 'Ingresa un correo electrónico válido.');
  assert.equal(typeof errors.password, 'string');
  assert.equal(errors.confirmPassword, 'Ingresa nuevamente tu contraseña.');

  const missing = validateRegisterForm({});
  assert.equal(missing.name, 'Ingresa tu nombre.');
  assert.equal(missing.lastname, 'Ingresa tu apellido.');
  assert.equal(missing.ci, 'Ingresa tu cédula.');
  assert.equal(missing.email, 'Ingresa tu correo electrónico.');
  assert.equal(missing.confirmPassword, 'Ingresa nuevamente tu contraseña.');

  const mismatch = validateRegisterForm({
    name: 'Ana',
    lastname: 'Pérez',
    ci: '12345',
    email: 'ana@example.com',
    password: 'Abc12345!',
    confirmPassword: 'Abc12345?',
  });
  assert.equal(mismatch.confirmPassword, 'Las contraseñas no coinciden.');
  assert.equal(mismatch.name, undefined);

  const valid = validateRegisterForm({
    name: 'Ana',
    lastname: 'Pérez',
    ci: '12345',
    email: 'ana@example.com',
    password: 'Abc12345!',
    confirmPassword: 'Abc12345!',
  });
  assert.deepEqual(valid, {});
});

test('validateForgotPasswordForm valida correo', () => {
  assert.equal(
    validateForgotPasswordForm({ email: '' }).email,
    'Ingresa tu correo electrónico.'
  );
  assert.equal(
    validateForgotPasswordForm({ email: 'nope' }).email,
    'Ingresa un correo electrónico válido.'
  );
  assert.deepEqual(validateForgotPasswordForm({ email: 'ana@example.com' }), {});
});

test('validateComplaintForm valida descripción y tipo; la ubicación es opcional', () => {
  const nine = validateComplaintForm({
    description: '123456789',
    typeId: 't1',
    locationLat: 1,
    locationLon: 2,
  });
  assert.equal(nine.description, 'La descripción debe tener al menos 10 caracteres.');

  const ten = validateComplaintForm({
    description: '1234567890',
    typeId: 't1',
    locationLat: 1,
    locationLon: 2,
  });
  assert.deepEqual(ten, {});

  const max = validateComplaintForm({
    description: 'a'.repeat(2000),
    typeId: 't1',
    locationLat: 1,
    locationLon: 2,
  });
  assert.deepEqual(max, {});

  const tooLong = validateComplaintForm({
    description: 'a'.repeat(2001),
    typeId: 't1',
    locationLat: 1,
    locationLon: 2,
  });
  assert.equal(
    tooLong.description,
    'La descripción no puede superar los 2000 caracteres.'
  );

  const spaces = validateComplaintForm({
    description: '          ',
    typeId: '',
    locationLat: null,
    locationLon: null,
  });
  assert.equal(spaces.description, 'La descripción es obligatoria.');
  assert.equal(spaces.typeId, 'Selecciona un tipo de queja.');
  assert.equal(spaces.location, undefined);

  const noLocation = validateComplaintForm({
    description: '1234567890',
    typeId: 't1',
  });
  assert.deepEqual(noLocation, {});

  const nullCoords = validateComplaintForm({
    description: '1234567890',
    typeId: 't1',
    locationLat: null,
    locationLon: undefined,
  });
  assert.deepEqual(nullCoords, {});
});

test('validateProfileForm reutiliza mensajes de nombre, apellido y correo', () => {
  const errors = validateProfileForm({ name: '', lastname: ' ', email: 'x' });
  assert.equal(errors.name, 'Ingresa tu nombre.');
  assert.equal(errors.lastname, 'Ingresa tu apellido.');
  assert.equal(errors.email, 'Ingresa un correo electrónico válido.');
  assert.deepEqual(
    validateProfileForm({
      name: 'Ana',
      lastname: 'Pérez',
      email: 'ana@example.com',
    }),
    {}
  );
});

test('validateChangePasswordForm valida actual, política y confirmación', () => {
  const errors = validateChangePasswordForm({
    currentPassword: '',
    newPassword: 'Abc1234',
    confirmPassword: 'otra',
  });
  assert.equal(errors.currentPassword, 'Ingresa tu contraseña actual.');
  assert.equal(typeof errors.newPassword, 'string');
  assert.equal(errors.confirmPassword, 'Las contraseñas no coinciden.');

  const empty = validateChangePasswordForm({});
  assert.equal(empty.currentPassword, 'Ingresa tu contraseña actual.');
  assert.equal(empty.confirmPassword, 'Ingresa nuevamente tu contraseña.');

  assert.deepEqual(
    validateChangePasswordForm({
      currentPassword: 'Vieja123!',
      newPassword: 'Abc12345!',
      confirmPassword: 'Abc12345!',
    }),
    {}
  );
});

test('validateRatingForm exige calificación entera de 1 a 5 y comentario máximo 500', () => {
  const missing = validateRatingForm({ rating: null, comment: '' });
  assert.equal(
    missing.rating,
    'Selecciona una calificación de 1 a 5 estrellas.'
  );
  assert.equal(missing.comment, undefined);

  assert.equal(
    validateRatingForm({ rating: 0 }).rating,
    'Selecciona una calificación de 1 a 5 estrellas.'
  );
  assert.equal(
    validateRatingForm({ rating: 6 }).rating,
    'Selecciona una calificación de 1 a 5 estrellas.'
  );
  assert.equal(
    validateRatingForm({ rating: 2.5 }).rating,
    'Selecciona una calificación de 1 a 5 estrellas.'
  );

  assert.deepEqual(validateRatingForm({ rating: 1 }), {});
  assert.deepEqual(validateRatingForm({ rating: 5, comment: 'Excelente' }), {});
  assert.deepEqual(
    validateRatingForm({ rating: 4, comment: 'a'.repeat(500) }),
    {}
  );

  const tooLong = validateRatingForm({
    rating: 4,
    comment: 'a'.repeat(501),
  });
  assert.equal(
    tooLong.comment,
    'El comentario no puede superar los 500 caracteres.'
  );
});

test('validateMessageForm exige cuerpo de 1 a 2000 caracteres', () => {
  assert.equal(validateMessageForm({ body: '' }).body, 'Escribe tu comentario.');
  assert.equal(
    validateMessageForm({ body: '   ' }).body,
    'Escribe tu comentario.'
  );
  assert.equal(validateMessageForm({}).body, 'Escribe tu comentario.');

  assert.deepEqual(validateMessageForm({ body: 'Hola' }), {});
  assert.deepEqual(validateMessageForm({ body: 'a'.repeat(2000) }), {});

  assert.equal(
    validateMessageForm({ body: 'a'.repeat(2001) }).body,
    'El comentario no puede superar los 2000 caracteres.'
  );
});

test('hasErrors detecta errores presentes', () => {
  assert.equal(hasErrors({}), false);
  assert.equal(hasErrors({ name: 'x' }), true);
  assert.equal(hasErrors(undefined), false);
  assert.equal(hasErrors(null), false);
});
