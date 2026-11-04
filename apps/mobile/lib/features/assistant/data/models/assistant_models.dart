class Faq {
  const Faq({required this.id, required this.pregunta, required this.respuesta});

  final int id;
  final String pregunta;
  final String respuesta;

  factory Faq.fromJson(Map<String, dynamic> json) => Faq(
        id: (json['id'] as num).toInt(),
        pregunta: json['pregunta'] as String,
        respuesta: json['respuesta'] as String,
      );
}

class AssistantAnswer {
  const AssistantAnswer({
    required this.type,
    required this.answer,
    required this.faqId,
    required this.suggestedAction,
  });

  final String type;
  final String answer;
  final int? faqId;
  final String? suggestedAction;

  factory AssistantAnswer.fromJson(Map<String, dynamic> json) => AssistantAnswer(
        type: json['type'] as String? ?? 'no_match',
        answer: json['answer'] as String? ?? '',
        faqId: (json['faqId'] as num?)?.toInt(),
        suggestedAction: json['suggestedAction'] as String?,
      );
}

enum ChatRole { user, assistant }

class ChatMessage {
  const ChatMessage({
    required this.role,
    required this.text,
    this.suggestedAction,
  });

  final ChatRole role;
  final String text;
  final String? suggestedAction;

  bool get canCreateReport => suggestedAction == 'create_report';
}
