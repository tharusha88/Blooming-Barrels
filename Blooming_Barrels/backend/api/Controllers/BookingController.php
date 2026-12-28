<?php
require_once __DIR__ . '/../Models/ServiceRequest.php';
require_once __DIR__ . '/../../utils/Validator.php';

class BookingController {
    private $serviceRequest;

    public function __construct($db) {
        $this->serviceRequest = new ServiceRequest($db);
    }

    // POST /api/booking. The customer is always the signed-in user, never a user_id from the form.
    public function create($user_id, $data) {
        $title = textInput($data, 'title');
        $location = textInput($data, 'location');
        $preferred_date = textInput($data, 'preferred_date');
        $priority = textInput($data, 'priority');
        $has_template = isset($data['template_id']) && $data['template_id'] !== '';
        $template_id = positiveInt($data['template_id'] ?? null);

        $validator = new Validator();
        $validator
            ->validateMaxLength($title, 255, 'title')
            ->validateMaxLength($location, 255, 'location')
            ->validateDate($preferred_date, 'preferred_date')
            ->validateRequired($title, 'title');
        if ($validator->hasErrors()) {
            Response::error($validator->getFirstError(), 422);
        }
        if ($has_template && ($template_id === null || !$this->serviceRequest->templateExists($template_id))) {
            Response::error('That design is no longer available. Choose another one.', 422);
        }

        $attachments = is_array($data['attachments'] ?? null) ? array_filter($data['attachments'], 'is_string') : [];
        $id = $this->serviceRequest->create([
            'requested_by_user_id' => $user_id,
            'template_id' => $template_id,
            'title' => $title,
            'description' => textInput($data, 'description'),
            'location' => $location,
            'preferred_date' => $preferred_date === '' ? null : $preferred_date,
            'attachments' => $attachments ? json_encode(array_slice(array_values($attachments), 0, 10)) : null,
            'priority' => in_array($priority, ['low', 'normal', 'high'], true) ? $priority : 'normal',
            'status' => 'queued'
        ]);
        Response::json(['success' => true, 'request_id' => $id], 201);
    }
}
