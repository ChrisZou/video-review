import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      },
    });
  }

  const corsHeaders = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
  };

  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data: videos, error } = await supabaseAdmin
      .from('videos')
      .select('id, url, duration')
      .or('duration.eq.0,duration.is.null');

    if (error) {
      throw new Error(`查询失败: ${error.message}`);
    }

    const results = [];

    for (const video of videos || []) {
      try {
        const response = await fetch(video.url, { method: 'HEAD' });
        const contentLength = response.headers.get('content-length');

        let duration = 0;
        if (contentLength) {
          const fileSize = parseInt(contentLength);
          const bitrate = 2000000;
          duration = Math.round(fileSize * 8 / bitrate);
        }

        if (duration === 0) {
          duration = 60;
        }

        const { error: updateError } = await supabaseAdmin
          .from('videos')
          .update({ duration })
          .eq('id', video.id);

        if (updateError) {
          results.push({ id: video.id, error: updateError.message });
        } else {
          results.push({ id: video.id, duration, success: true });
        }
      } catch (err: any) {
        results.push({ id: video.id, error: err.message });
      }
    }

    return new Response(JSON.stringify({
      success: true,
      updated: results.filter(r => r.success).length,
      results
    }), { headers: corsHeaders });

  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: corsHeaders,
    });
  }
});
