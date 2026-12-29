import json
import os
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_POST

@require_GET
def health_view(request):
    return JsonResponse({'status': 'ok', 'service': 'Vasanth AI API'})

@csrf_exempt
@require_POST
def chat_view(request):
    try:
        body = json.loads(request.body or '{}')
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Request must contain valid JSON.'}, status=400)
    messages = body.get('messages', [])
    if not isinstance(messages, list) or not messages:
        return JsonResponse({'error': 'Send at least one message.'}, status=400)
    safe_messages = [{'role': 'system', 'content': 'You are Vasanth AI, a helpful, accurate conversational assistant. Explain clearly, use markdown when useful, and be honest about uncertainty.'}]
    for item in messages[-20:]:
        if not isinstance(item, dict) or item.get('role') not in ('user', 'assistant') or not isinstance(item.get('content'), str):
            return JsonResponse({'error': 'Each message must have a user/assistant role and text content.'}, status=400)
        text = item['content'].strip()
        if text:
            safe_messages.append({'role': item['role'], 'content': text[:12000]})
    if safe_messages[-1]['role'] != 'user':
        return JsonResponse({'error': 'The last message must be from the user.'}, status=400)
    api_key = os.getenv('OPENAI_API_KEY', '').strip()
    if not api_key:
        return JsonResponse({'error': 'AI is not configured. Add OPENAI_API_KEY to the backend environment.'}, status=503)
    endpoint = os.getenv('OPENAI_API_BASE_URL', 'https://api.openai.com/v1').rstrip('/') + '/chat/completions'
    payload = json.dumps({'model': os.getenv('OPENAI_MODEL', 'gpt-4o-mini'), 'messages': safe_messages, 'temperature': 0.7}).encode()
    req = Request(endpoint, data=payload, headers={'Authorization': 'Bearer ' + api_key, 'Content-Type': 'application/json'}, method='POST')
    try:
        with urlopen(req, timeout=60) as response:
            result = json.loads(response.read().decode())
        answer = result['choices'][0]['message']['content']
        if not isinstance(answer, str) or not answer.strip():
            raise ValueError('Empty response')
        return JsonResponse({'reply': answer.strip()})
    except HTTPError as exc:
        return JsonResponse({'error': 'AI provider error. Check API key, model and usage. ' + exc.read().decode(errors='replace')[:300]}, status=502)
    except (URLError, TimeoutError, KeyError, IndexError, TypeError, ValueError):
        return JsonResponse({'error': 'Could not get a valid response from the AI provider. Check the server configuration and try again.'}, status=502)
