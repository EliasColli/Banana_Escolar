import 'package:dio/dio.dart';

import '../models/assistant_models.dart';

class AssistantApiService {
  AssistantApiService(this._dio);

  final Dio _dio;

  Future<List<Faq>> faqs() async {
    final response = await _dio.get<List<dynamic>>('/assistant/faqs');
    return (response.data ?? const [])
        .whereType<Map<String, dynamic>>()
        .map(Faq.fromJson)
        .toList(growable: false);
  }

  Future<AssistantAnswer> ask(String message) async {
    final response = await _dio.post<Map<String, dynamic>>(
      '/assistant/ask',
      data: {'message': message},
    );
    return AssistantAnswer.fromJson(response.data!);
  }
}
