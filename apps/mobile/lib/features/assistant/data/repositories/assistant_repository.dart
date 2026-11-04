import '../models/assistant_models.dart';
import '../services/assistant_api_service.dart';

class AssistantRepository {
  AssistantRepository(this._api);

  final AssistantApiService _api;

  Future<List<Faq>> faqs() => _api.faqs();

  Future<AssistantAnswer> ask(String message) => _api.ask(message);
}
