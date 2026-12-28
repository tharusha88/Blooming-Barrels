<?php
require_once __DIR__ . '/Validator.php';

// Reads and checks the account fields sent by sign-up, profile and admin forms.
class UserInput {
    // Column name => the names a form may use for it
    const NAMES = [
        'first_name' => ['first_name', 'firstName'],
        'last_name' => ['last_name', 'lastName'],
        'email' => ['email'],
        'password' => ['password'],
        'phone' => ['phone'],
        'address' => ['address'],
        'date_of_birth' => ['date_of_birth', 'dateOfBirth', 'dob'],
        'role_id' => ['role_id', 'roleId']
    ];
    // What people may change about themselves. The profile page says the email cannot be changed.
    const PROFILE = ['first_name', 'last_name', 'phone', 'address', 'date_of_birth'];

    // The allowed fields that were sent, and nothing else. Empty optional fields become null.
    public static function read($input, $allowed) {
        $data = [];
        foreach ($allowed as $field) {
            foreach (self::NAMES[$field] as $name) {
                if (!array_key_exists($name, $input)) {
                    continue;
                }
                $value = is_scalar($input[$name]) ? (string)$input[$name] : '';
                $data[$field] = $field === 'password' ? $value : trim($value);
                break;
            }
        }
        foreach (['phone', 'address', 'date_of_birth'] as $field) {
            if (isset($data[$field]) && $data[$field] === '') {
                $data[$field] = null;
            }
        }
        // A blank password or role means "leave it as it is"
        foreach (['password', 'role_id'] as $field) {
            if (isset($data[$field]) && $data[$field] === '') {
                unset($data[$field]);
            }
        }
        return $data;
    }

    // The first problem as a sentence, or null when everything is fine.
    // $required fields must be present. Other fields are only checked when they were sent.
    public static function problem($data, $required = []) {
        $validator = new Validator();
        $limits = ['first_name' => 100, 'last_name' => 100, 'email' => 255, 'phone' => 20, 'address' => 1000];

        foreach ($limits as $field => $limit) {
            if (isset($data[$field])) {
                $validator->validateMaxLength($data[$field], $limit, $field);
            }
        }
        if (isset($data['email'])) {
            $validator->validateEmail($data['email']);
        }
        if (isset($data['password'])) {
            $validator->validatePassword($data['password']);
        }
        if (isset($data['date_of_birth'])) {
            $validator->validateDate($data['date_of_birth'], 'date_of_birth');
        }
        foreach (['first_name', 'last_name', 'email', 'password'] as $field) {
            if (in_array($field, $required, true) || ($field !== 'password' && array_key_exists($field, $data))) {
                $validator->validateRequired($data[$field] ?? '', $field);
            }
        }
        return $validator->hasErrors() ? $validator->getFirstError() : null;
    }
}
