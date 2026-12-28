<?php

class Validator {
    private $errors = [];

    // 'first_name' becomes 'First name'
    private function label($field_name) {
        return ucfirst(str_replace('_', ' ', $field_name));
    }

    // Characters, not bytes, so names in any alphabet are counted fairly
    private function length($value) {
        $value = trim((string)$value);
        $count = preg_match_all('/./su', $value);
        return $count === false ? strlen($value) : $count;
    }

    public function validateEmail($email, $field_name = 'email') {
        if (empty($email)) {
            $this->errors[$field_name] = $this->label($field_name) . ' is required.';
        } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->errors[$field_name] = 'Enter an email address like name@example.com.';
        }
        return $this;
    }

    public function validatePassword($password, $field_name = 'password') {
        if (empty($password)) {
            $this->errors[$field_name] = $this->label($field_name) . ' is required.';
        } elseif (strlen($password) < PASSWORD_MIN_LENGTH) {
            $this->errors[$field_name] = $this->label($field_name) . ' must be at least ' . PASSWORD_MIN_LENGTH . ' characters.';
        }
        return $this;
    }

    public function validateRequired($value, $field_name) {
        if (trim((string)$value) === '') {
            $this->errors[$field_name] = $this->label($field_name) . ' is required.';
        }
        return $this;
    }

    public function validateMinLength($value, $min_length, $field_name) {
        if ($this->length($value) < $min_length) {
            $this->errors[$field_name] = $this->label($field_name) . " must be at least {$min_length} characters.";
        }
        return $this;
    }

    public function validateMaxLength($value, $max_length, $field_name) {
        if ($this->length($value) > $max_length) {
            $this->errors[$field_name] = $this->label($field_name) . " must be {$max_length} characters or fewer.";
        }
        return $this;
    }

    public function validateDate($date, $field_name = 'date') {
        if (!empty($date)) {
            $d = DateTime::createFromFormat('Y-m-d', $date);
            if (!$d || $d->format('Y-m-d') !== $date) {
                $this->errors[$field_name] = $this->label($field_name) . ' must be a real date written as YYYY-MM-DD.';
            }
        }
        return $this;
    }

    public function hasErrors() {
        return !empty($this->errors);
    }

    public function getErrors() {
        return $this->errors;
    }

    public function getFirstError() {
        return reset($this->errors);
    }

    public function addError($field, $message) {
        $this->errors[$field] = $message;
        return $this;
    }
}
